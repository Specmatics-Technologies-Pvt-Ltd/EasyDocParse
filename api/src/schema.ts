/**
 * Turns what a caller sends as `schema` into a JSON Schema the engine can be held to.
 *
 * Three accepted forms:
 *   - a preset name:      invoice
 *   - shorthand:          {"vendor": "string", "total": "number", "items": [{"name": "string"}]}
 *   - full JSON Schema:   {"type": "object", "properties": {...}}
 *
 * Every field ends up required-but-nullable, so a value missing from the document
 * comes back as null and is never invented.
 */
export type JsonSchema = Record<string, any>;

export class SchemaError extends Error {}

const SCALARS: Record<string, JsonSchema> = {
  string: { type: "string" },
  number: { type: "number" },
  integer: { type: "integer" },
  boolean: { type: "boolean" },
  date: { type: "string", format: "date" },
};

// Keywords the engine's structured output does not accept; dropped, not rejected.
const UNSUPPORTED = [
  "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf",
  "minLength", "maxLength", "pattern", "minItems", "maxItems", "uniqueItems",
];

function allowsNull(schema: JsonSchema): boolean {
  if (schema.type === "null") return true;
  if (Array.isArray(schema.type) && schema.type.includes("null")) return true;
  return Array.isArray(schema.anyOf) && schema.anyOf.some(allowsNull);
}

function nullable(schema: JsonSchema): JsonSchema {
  return allowsNull(schema) ? schema : { anyOf: [schema, { type: "null" }] };
}

export function fromShorthand(shape: unknown, path = "schema", insideArray = false): JsonSchema {
  if (typeof shape === "string") {
    const scalar = SCALARS[shape];
    if (!scalar) {
      throw new SchemaError(
        `Unknown type "${shape}" at ${path}. Use string, number, integer, boolean or date.`,
      );
    }
    return insideArray ? { ...scalar } : nullable({ ...scalar });
  }
  if (Array.isArray(shape)) {
    if (shape.length !== 1) {
      throw new SchemaError(`A list at ${path} must contain exactly one item shape, e.g. ["string"].`);
    }
    return { type: "array", items: fromShorthand(shape[0], `${path}[]`, true) };
  }
  if (shape && typeof shape === "object") {
    const properties: Record<string, JsonSchema> = {};
    for (const [key, value] of Object.entries(shape)) {
      properties[key] = fromShorthand(value, `${path}.${key}`);
    }
    if (Object.keys(properties).length === 0) {
      throw new SchemaError(`The object at ${path} has no fields.`);
    }
    return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
  }
  throw new SchemaError(`Invalid value at ${path}.`);
}

/** Makes a caller's JSON Schema strict: closed objects, all fields required, optional ones nullable. */
export function strictify(schema: JsonSchema): JsonSchema {
  const out: JsonSchema = { ...schema };
  for (const keyword of UNSUPPORTED) delete out[keyword];
  if (out.type === "object" || out.properties) {
    const wasRequired = new Set<string>(Array.isArray(out.required) ? out.required : []);
    const properties: Record<string, JsonSchema> = {};
    for (const [key, value] of Object.entries((out.properties ?? {}) as Record<string, JsonSchema>)) {
      const child = strictify(value);
      properties[key] = wasRequired.has(key) ? child : nullable(child);
    }
    out.type = "object";
    out.properties = properties;
    out.required = Object.keys(properties);
    out.additionalProperties = false;
  }
  if (out.items && typeof out.items === "object") out.items = strictify(out.items);
  for (const keyword of ["anyOf", "allOf"]) {
    if (Array.isArray(out[keyword])) out[keyword] = out[keyword].map(strictify);
  }
  for (const keyword of ["$defs", "definitions"]) {
    if (out[keyword] && typeof out[keyword] === "object") {
      out[keyword] = Object.fromEntries(
        Object.entries(out[keyword] as Record<string, JsonSchema>).map(([k, v]) => [k, strictify(v)]),
      );
    }
  }
  return out;
}

/** Parses a caller-supplied schema string (shorthand or JSON Schema) into a strict JSON Schema. */
export function parseCustomSchema(input: string): JsonSchema {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    throw new SchemaError("`schema` must be a preset name or valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new SchemaError("`schema` must be a JSON object.");
  }
  const obj = parsed as JsonSchema;
  const isJsonSchema = obj.type === "object" && obj.properties && typeof obj.properties === "object";
  const schema = isJsonSchema ? strictify(obj) : fromShorthand(obj);
  if (Object.keys(schema.properties ?? {}).length === 0) {
    throw new SchemaError("`schema` must define at least one field.");
  }
  return schema;
}

/** The shape the engine must return: the caller's data plus where each value was found. */
export function withSources(dataSchema: JsonSchema): JsonSchema {
  return {
    type: "object",
    properties: {
      data: dataSchema,
      sources: {
        type: "array",
        items: {
          type: "object",
          properties: {
            field: { type: "string" },
            page: { type: "integer" },
            text: { type: "string" },
          },
          required: ["field", "page", "text"],
          additionalProperties: false,
        },
      },
    },
    required: ["data", "sources"],
    additionalProperties: false,
  };
}
