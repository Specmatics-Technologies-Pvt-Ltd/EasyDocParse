import { fromShorthand } from "../schema";
import { differs, num, sumField, type Preset, type Warning } from "./types";

export type { Preset, Warning } from "./types";

const party = { name: "string", address: "string" };

const invoice: Preset = {
  name: "invoice",
  version: 1,
  schema: fromShorthand({
    invoice_number: "string",
    invoice_date: "date",
    due_date: "date",
    purchase_order_number: "string",
    currency: "string",
    vendor: { name: "string", address: "string", tax_id: "string", email: "string", phone: "string" },
    customer: { name: "string", address: "string", tax_id: "string" },
    line_items: [{ description: "string", quantity: "number", unit_price: "number", amount: "number" }],
    subtotal: "number",
    tax: "number",
    discount: "number",
    total: "number",
    amount_due: "number",
    payment_terms: "string",
  }),
  instructions: `This is an invoice.
- The vendor is the party that issued the invoice and is owed money. The customer is the party billed ("Bill to"). Do not swap them. A "Ship to" address is not the customer unless no "Bill to" exists.
- A tax registration number (VAT, GSTIN, EIN, ABN) printed in the header or next to the issuer's name belongs to the vendor.
- line_items are only goods or services charged on this invoice. Leave out subtotal, tax, shipping-summary, "previous balance" and payment rows.
- amount is the line total. If a line shows only one figure, that figure is the amount.
- tax is the total tax amount in money, not a percentage. discount is a positive number.
- total is the invoice total including tax. amount_due is what remains to be paid after any payments or credits shown.
- currency is the ISO 4217 code (USD, EUR, INR, ZAR). Infer it from the symbol only when the country makes it unambiguous.`,
  check(data): Warning[] {
    const warnings: Warning[] = [];
    const lines = sumField(data.line_items, "amount");
    if (differs(lines, data.subtotal)) {
      warnings.push({
        code: "line_items_mismatch",
        message: `Line items add up to ${lines}, but subtotal is ${data.subtotal}.`,
        fields: ["line_items", "subtotal"],
      });
    }
    if (data.subtotal !== null && data.total !== null) {
      const expected = num(data.subtotal) + num(data.tax) - num(data.discount);
      if (differs(expected, data.total)) {
        warnings.push({
          code: "totals_mismatch",
          message: `Subtotal plus tax minus discount is ${expected}, but total is ${data.total}.`,
          fields: ["subtotal", "tax", "discount", "total"],
        });
      }
    }
    return warnings;
  },
};

const receipt: Preset = {
  name: "receipt",
  version: 1,
  schema: fromShorthand({
    merchant: { name: "string", address: "string", phone: "string" },
    date: "date",
    time: "string",
    currency: "string",
    items: [{ description: "string", quantity: "number", amount: "number" }],
    subtotal: "number",
    tax: "number",
    tip: "number",
    total: "number",
    payment_method: "string",
    card_last4: "string",
  }),
  instructions: `This is a retail or restaurant receipt.
- merchant is the business that sold the goods, usually printed at the top.
- items are purchased products only. Leave out subtotal, tax, tip, change and loyalty-point rows.
- total is the final amount charged, including tax and tip. Do not use "cash tendered" or "change" as the total.
- time is as printed, in 24-hour HH:MM when it can be determined.
- payment_method is a short word such as cash, visa, mastercard, upi. card_last4 is digits only.
- currency is the ISO 4217 code.`,
  check(data): Warning[] {
    if (data.subtotal === null || data.total === null) return [];
    const expected = num(data.subtotal) + num(data.tax) + num(data.tip);
    return differs(expected, data.total)
      ? [{
          code: "totals_mismatch",
          message: `Subtotal plus tax and tip is ${expected}, but total is ${data.total}.`,
          fields: ["subtotal", "tax", "tip", "total"],
        }]
      : [];
  },
};

const bankStatement: Preset = {
  name: "bank_statement",
  version: 1,
  schema: fromShorthand({
    bank_name: "string",
    account_holder: "string",
    account_number: "string",
    currency: "string",
    period_start: "date",
    period_end: "date",
    opening_balance: "number",
    closing_balance: "number",
    transactions: [{ date: "date", description: "string", amount: "number", balance: "number" }],
  }),
  instructions: `This is a bank or card account statement.
- Extract every transaction row, in the order printed. Never summarise, skip or merge rows.
- amount is signed: money leaving the account (debit, withdrawal, payment, fee) is negative; money entering (credit, deposit) is positive. Use the debit/credit columns, a DR/CR marker, or the change in running balance to decide the sign.
- balance is the running balance printed on that row, or null if the row has none.
- A description that wraps over several printed lines is one transaction.
- "Balance brought forward", "opening balance" and "closing balance" rows are not transactions.
- Transaction dates often omit the year; take it from the statement period.
- currency is the ISO 4217 code.`,
  check(data): Warning[] {
    const moved = sumField(data.transactions, "amount");
    if (moved === null || data.opening_balance === null || data.closing_balance === null) return [];
    const expected = data.opening_balance + moved;
    return differs(expected, data.closing_balance)
      ? [{
          code: "balance_mismatch",
          message: `Opening balance plus all transactions is ${Number(expected.toFixed(2))}, but closing balance is ${data.closing_balance}. A transaction may be missing or have the wrong sign.`,
          fields: ["opening_balance", "transactions", "closing_balance"],
        }]
      : [];
  },
};

const resume: Preset = {
  name: "resume",
  version: 1,
  schema: fromShorthand({
    name: "string",
    email: "string",
    phone: "string",
    location: "string",
    summary: "string",
    work_experience: [
      { company: "string", title: "string", start_date: "string", end_date: "string", description: "string" },
    ],
    education: [
      { institution: "string", degree: "string", field: "string", start_date: "string", end_date: "string" },
    ],
    skills: ["string"],
    languages: ["string"],
    certifications: ["string"],
  }),
  instructions: `This is a resume or CV.
- List work_experience and education newest first, one entry per role or qualification.
- Dates are YYYY-MM when a month is given, otherwise YYYY. For a current role, end_date is "present".
- description is the role's responsibilities and achievements as written, joined into one text.
- skills are individual skills, one per entry, not whole sentences.
- Do not infer anything not written, such as age, gender or nationality.`,
};

const idDocument: Preset = {
  name: "id_document",
  version: 1,
  schema: fromShorthand({
    document_type: "string",
    document_number: "string",
    first_name: "string",
    last_name: "string",
    full_name: "string",
    date_of_birth: "date",
    sex: "string",
    nationality: "string",
    issuing_country: "string",
    issue_date: "date",
    expiry_date: "date",
    address: "string",
    mrz: "string",
  }),
  instructions: `This is an identity document: a passport, driving licence, national ID card or residence permit.
- document_type is one of: passport, driving_licence, national_id, residence_permit, other.
- Read printed fields from the visual zone. If a machine-readable zone (MRZ) is present, copy it exactly into mrz, lines separated by a newline, and prefer the printed fields when the two disagree.
- Dates on IDs are ambiguous between day-first and month-first; use the issuing country's convention.
- issuing_country and nationality are ISO 3166-1 alpha-3 codes (USA, IND, ZAF).
- sex is M, F or X as printed.
- Report what is printed. Do not judge whether the document is genuine.`,
};

const contract: Preset = {
  name: "contract",
  version: 1,
  schema: fromShorthand({
    title: "string",
    contract_type: "string",
    parties: [{ name: "string", role: "string", address: "string" }],
    effective_date: "date",
    end_date: "date",
    term: "string",
    renewal_terms: "string",
    termination_terms: "string",
    governing_law: "string",
    payment_terms: "string",
    total_value: "number",
    currency: "string",
    signatories: [{ name: "string", title: "string", party: "string", date_signed: "date" }],
  }),
  instructions: `This is a contract or legal agreement.
- contract_type is a short label such as nda, employment, lease, services, sale, loan, licence.
- parties are the legal entities bound by the agreement, with role as the contract names them (e.g. "Supplier", "Client", "Landlord").
- effective_date is when the agreement takes effect, which may differ from the signing dates.
- end_date only if a fixed end date is stated or follows directly from the term; otherwise null.
- term, renewal_terms, termination_terms and payment_terms are short plain summaries of what the contract says, including notice periods and amounts. Do not add interpretation or legal advice.
- total_value only if the contract states a total price or value.
- signatories are the people who signed, each with the party they signed for.`,
};

const payslip: Preset = {
  name: "payslip",
  version: 1,
  schema: fromShorthand({
    employer: party,
    employee: { name: "string", employee_id: "string", designation: "string", tax_id: "string" },
    pay_period_start: "date",
    pay_period_end: "date",
    pay_date: "date",
    currency: "string",
    earnings: [{ label: "string", amount: "number" }],
    deductions: [{ label: "string", amount: "number" }],
    gross_pay: "number",
    total_deductions: "number",
    net_pay: "number",
    year_to_date: { gross: "number", deductions: "number", net: "number" },
  }),
  instructions: `This is a payslip (salary slip, pay stub).
- earnings and deductions are the individual lines for this pay period, with labels exactly as printed (Basic, HRA, PF, TDS, PAYE, UIF and so on). Amounts are positive.
- Many payslips print a "this period" column next to a "year to date" column. earnings, deductions, gross_pay, total_deductions and net_pay come from the current-period column only. Year-to-date totals go in year_to_date.
- Employer contributions that are not taken from the employee's pay are not deductions.
- net_pay is the amount paid to the employee.
- currency is the ISO 4217 code.`,
  check(data): Warning[] {
    const warnings: Warning[] = [];
    const earned = sumField(data.earnings, "amount");
    if (differs(earned, data.gross_pay)) {
      warnings.push({
        code: "earnings_mismatch",
        message: `Earnings add up to ${earned}, but gross pay is ${data.gross_pay}.`,
        fields: ["earnings", "gross_pay"],
      });
    }
    if (data.gross_pay !== null && data.total_deductions !== null) {
      const expected = data.gross_pay - data.total_deductions;
      if (differs(expected, data.net_pay)) {
        warnings.push({
          code: "net_pay_mismatch",
          message: `Gross pay minus deductions is ${expected}, but net pay is ${data.net_pay}.`,
          fields: ["gross_pay", "total_deductions", "net_pay"],
        });
      }
    }
    return warnings;
  },
};

const billOfLading: Preset = {
  name: "bill_of_lading",
  version: 1,
  schema: fromShorthand({
    bl_number: "string",
    booking_number: "string",
    shipper: party,
    consignee: party,
    notify_party: party,
    carrier: "string",
    vessel: "string",
    voyage_number: "string",
    port_of_loading: "string",
    port_of_discharge: "string",
    place_of_receipt: "string",
    place_of_delivery: "string",
    containers: [{ container_number: "string", seal_number: "string", type: "string" }],
    goods: [
      {
        description: "string",
        packages: "number",
        package_type: "string",
        gross_weight: "number",
        weight_unit: "string",
        volume: "number",
        volume_unit: "string",
      },
    ],
    freight_terms: "string",
    number_of_originals: "integer",
    issue_date: "date",
    issue_place: "string",
  }),
  instructions: `This is a bill of lading or sea waybill.
- shipper, consignee and notify_party come from their labelled boxes. "To order" or "To order of <bank>" is a valid consignee name; copy it as written.
- Container numbers are four letters followed by seven digits (e.g. MSKU1234567). Pair each container with its seal number and type (20GP, 40HC and so on).
- goods rows hold the cargo description with package count, gross weight and volume, with units as printed (KGS, LBS, CBM).
- freight_terms is "prepaid" or "collect" when stated.
- Forms are dense and often stamped or handwritten over. Read each value from inside its own box, and return null when a box is empty or unreadable.`,
};

const PRESETS = new Map<string, Preset>(
  [invoice, receipt, bankStatement, resume, idDocument, contract, payslip, billOfLading].map((p) => [p.name, p]),
);

export const presetNames = [...PRESETS.keys()];

/** Looks up "invoice" or "invoice@1". Returns undefined for an unknown name or version. */
export function getPreset(ref: string): Preset | undefined {
  const [name, version] = ref.split("@");
  const preset = PRESETS.get(name ?? "");
  if (!preset) return undefined;
  if (version !== undefined && Number(version) !== preset.version) return undefined;
  return preset;
}
