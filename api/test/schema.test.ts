import { describe, expect, it } from "vitest";
import { getPreset, presetNames } from "../src/presets/index";
import { parseCustomSchema, SchemaError } from "../src/schema";

describe("schema", () => {
  it("turns shorthand into a strict schema with nullable fields", () => {
    const schema = parseCustomSchema('{"vendor":"string","total":"number","items":[{"name":"string"}],"tags":["string"]}');
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required).toEqual(["vendor", "total", "items", "tags"]);
    expect(schema.properties.total).toEqual({ anyOf: [{ type: "number" }, { type: "null" }] });
    expect(schema.properties.items.items.additionalProperties).toBe(false);
    expect(schema.properties.tags.items).toEqual({ type: "string" });
  });

  it("makes optional JSON Schema fields nullable and drops unsupported keywords", () => {
    const schema = parseCustomSchema(
      JSON.stringify({
        type: "object",
        properties: { id: { type: "string", minLength: 3 }, qty: { type: "integer", minimum: 0 } },
        required: ["id"],
      }),
    );
    expect(schema.properties.id).toEqual({ type: "string" });
    expect(schema.properties.qty).toEqual({ anyOf: [{ type: "integer" }, { type: "null" }] });
    expect(schema.required).toEqual(["id", "qty"]);
  });

  it("rejects unknown types with a message that names the field", () => {
    expect(() => parseCustomSchema('{"total":"money"}')).toThrow(SchemaError);
    expect(() => parseCustomSchema('{"total":"money"}')).toThrow(/schema\.total/);
    expect(() => parseCustomSchema("{not json")).toThrow(SchemaError);
  });
});

describe("presets", () => {
  it("ships the eight launch presets", () => {
    expect(presetNames).toEqual([
      "invoice", "receipt", "bank_statement", "resume", "id_document", "contract", "payslip", "bill_of_lading",
    ]);
    expect(getPreset("invoice@1")?.name).toBe("invoice");
    expect(getPreset("invoice@2")).toBeUndefined();
  });

  it("flags a bank statement whose transactions do not reach the closing balance", () => {
    const check = getPreset("bank_statement")!.check!;
    const base = { opening_balance: 100, closing_balance: 130 };
    expect(check({ ...base, transactions: [{ amount: 50 }, { amount: -20 }] })).toEqual([]);
    expect(check({ ...base, transactions: [{ amount: 50 }] })[0]?.code).toBe("balance_mismatch");
  });

  it("flags payslip totals that do not add up, and stays quiet when values are missing", () => {
    const check = getPreset("payslip")!.check!;
    const ok = { earnings: [{ amount: 900 }, { amount: 100 }], gross_pay: 1000, total_deductions: 200, net_pay: 800 };
    expect(check(ok)).toEqual([]);
    expect(check({ ...ok, net_pay: 900 }).map((w) => w.code)).toEqual(["net_pay_mismatch"]);
    expect(check({ earnings: [], gross_pay: null, total_deductions: null, net_pay: null })).toEqual([]);
  });
});
