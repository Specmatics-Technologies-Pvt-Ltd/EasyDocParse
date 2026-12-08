# Schemas

The `schema` field says which values you want. It takes one of three forms.

## 1. A preset name

```
schema=invoice
```

A preset is a ready-made schema with reading rules for one kind of document. The names are
`invoice`, `receipt`, `bank_statement`, `resume`, `id_document`, `contract`, `payslip` and
`bill_of_lading`. [Presets](presets.md) lists the fields of each.

## 2. The short form

Write the fields you want as JSON, with a type for each.

```json
{
  "vendor": "string",
  "issued": "date",
  "total": "number",
  "paid": "boolean",
  "items": [{ "name": "string", "quantity": "integer" }],
  "tags": ["string"]
}
```

| Type | Comes back as |
|---|---|
| `string` | Text |
| `number` | A number, with decimals if any |
| `integer` | A whole number |
| `boolean` | `true` or `false` |
| `date` | Text in the form `YYYY-MM-DD` |

- A nested object is written as an object.
- A list is written as an array holding exactly one item shape.
- An object must have at least one field.

## 3. JSON Schema

If the JSON has `"type": "object"` and `properties`, it is treated as a JSON Schema.

```json
{
  "type": "object",
  "properties": {
    "policy_number": { "type": "string" },
    "cover": { "type": "string", "enum": ["basic", "full"] },
    "premium": { "type": "number" }
  },
  "required": ["policy_number"]
}
```

The schema is tightened before use:

- Objects are closed: no fields beyond the ones you list.
- A field you did not mark `required` may come back as `null`.
- These keywords are dropped, not rejected, because the models' structured output does not accept
  them: `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf`, `minLength`,
  `maxLength`, `pattern`, `minItems`, `maxItems`, `uniqueItems`.

## Missing values

In the short form and in presets, every field may be `null`. When the document does not show a
value, you get `null`; the model is told not to guess.

## Sources

Whatever form you use, the reply includes `sources`: for each field path, the page number and the
text the value was read from. Use it to show a reviewer where a value came from.

## Errors

A schema that cannot be used gets `400 invalid_schema` with a message naming the place, for example
`Unknown type "money" at schema.total. Use string, number, integer, boolean or date.`
