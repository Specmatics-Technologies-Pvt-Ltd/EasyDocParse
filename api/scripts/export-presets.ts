// Writes a summary of every preset (fields, types, checks) as JSON, for the website to display.
// Usage: npx tsx scripts/export-presets.ts <output file>
import { writeFileSync } from "node:fs";
import { getPreset, presetNames } from "../src/presets";

type Field = { name: string; type: string; children?: Field[] };

/** Fields are stored as "value or null"; this returns the value part. */
function unwrap(node: any): any {
  return Array.isArray(node?.anyOf) ? (node.anyOf.find((x: any) => x.type !== "null") ?? node) : node;
}

function typeOf(node: any): string {
  const t = Array.isArray(node.type) ? node.type.find((x: string) => x !== "null") : node.type;
  if (node.format === "date") return "date";
  if (node.enum) return node.enum.filter((v: unknown) => v !== null).join(" | ");
  return t ?? "string";
}

function fields(schema: any): Field[] {
  return Object.entries<any>(schema.properties ?? {}).map(([name, raw]) => {
    let node = raw;
    node = unwrap(node);
    const type = typeOf(node);
    if (type === "object") return { name, type, children: fields(node) };
    if (type === "array") {
      const item = unwrap(node.items ?? {});
      const itemType = typeOf(item);
      return itemType === "object"
        ? { name, type: "list", children: fields(item) }
        : { name, type: `list of ${itemType}` };
    }
    return { name, type };
  });
}

const out = presetNames.map((name) => {
  const preset = getPreset(name)!;
  return { name, version: preset.version, hasChecks: Boolean(preset.check), fields: fields(preset.schema) };
});
writeFileSync(process.argv[2]!, JSON.stringify(out, null, 2));
console.log(`Wrote ${out.length} presets.`);
