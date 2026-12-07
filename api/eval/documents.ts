// Test documents with known answers, one or more per preset. Everything in them is made up.
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";

export interface EvalDocument {
  name: string;
  preset: string;
  file: Buffer;
  pages: number;
  expected: Record<string, unknown>;
}

/** A small page writer: text at columns, moving down the page and onto new pages as needed. */
class Writer {
  page!: PDFPage;
  y = 0;
  pageNumber = 0;
  private constructor(
    public pdf: PDFDocument,
    private font: PDFFont,
    private bold: PDFFont,
    private onNewPage?: (w: Writer) => void,
  ) {}

  static async create(onNewPage?: (w: Writer) => void): Promise<Writer> {
    const pdf = await PDFDocument.create();
    const writer = new Writer(pdf, await pdf.embedFont(StandardFonts.Helvetica), await pdf.embedFont(StandardFonts.HelveticaBold), onNewPage);
    writer.newPage();
    return writer;
  }

  newPage() {
    this.page = this.pdf.addPage([595, 842]);
    this.pageNumber++;
    this.y = 800;
    this.onNewPage?.(this);
  }

  /** Writes cells on one line: [text, x] pairs. */
  line(cells: Array<[string, number]>, options: { size?: number; bold?: boolean; gap?: number } = {}) {
    const size = options.size ?? 10;
    if (this.y < 60) this.newPage();
    for (const [text, x] of cells) this.page.drawText(text, { x, y: this.y, size, font: options.bold ? this.bold : this.font });
    this.y -= options.gap ?? size + 5;
  }

  /** Writes a paragraph, wrapped to the page width. */
  paragraph(text: string, size = 10) {
    const words = text.split(" ");
    let current = "";
    for (const word of words) {
      if (this.font.widthOfTextAtSize(`${current} ${word}`, size) > 500) {
        this.line([[current, 40]], { size });
        current = word;
      } else current = current ? `${current} ${word}` : word;
    }
    if (current) this.line([[current, 40]], { size });
  }

  space(points = 10) {
    this.y -= points;
  }

  async done(): Promise<{ file: Buffer; pages: number }> {
    return { file: Buffer.from(await this.pdf.save()), pages: this.pdf.getPageCount() };
  }
}

const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round = (n: number) => Math.round(n * 100) / 100;
/** Repeatable "random" numbers, so every run builds the same documents. */
function sequence(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

export async function invoice(lines = 46): Promise<EvalDocument> {
  const names = ["Steel bracket 40mm", "Hex bolt M8 x 50", "Nylon washer 8mm", "Copper wire 2.5 sqmm (per m)", "PVC conduit 25mm", "LED panel 18W", "Cable tie 200mm (pack of 100)"];
  const prices = [125.5, 8.75, 1.2, 46, 88.9, 412, 95];
  const items = Array.from({ length: lines }, (_, i) => {
    const quantity = 3 + ((i * 7) % 40);
    return { description: names[i % 7]!, quantity, unit_price: prices[i % 7]!, amount: round(quantity * prices[i % 7]!) };
  });
  const subtotal = round(items.reduce((sum, item) => sum + item.amount, 0));
  const discount = 1500;
  const tax = round((subtotal - discount) * 0.18);
  const total = round(subtotal - discount + tax);

  const header = (w: Writer) => w.line([["#", 40], ["Description", 65], ["Qty", 330], ["Unit Price", 390], ["Amount (INR)", 480]], { size: 9, bold: true });
  const w = await Writer.create((writer) => {
    if (writer.pageNumber > 1) {
      writer.line([["Invoice NW/2026-27/004518 (continued)", 40]], { bold: true, gap: 22 });
      header(writer);
    }
  });
  w.line([["TAX INVOICE", 40]], { size: 18, bold: true, gap: 30 });
  w.line([["Northwind Electricals & Hardware Pvt. Ltd.", 40], ["Invoice No: NW/2026-27/004518", 360]], { bold: true });
  w.line([["Plot 14, Phase II, Peenya Industrial Area, Bengaluru 560058", 40], ["Invoice Date: 14 Nov 2026", 360]]);
  w.line([["GSTIN: 29AABCN4521K1Z7", 40], ["Due Date: 14-12-2026", 360]]);
  w.line([["accounts@northwind-electricals.example  |  +91 80 5550 0142", 40], ["PO Number: PO-77831", 360]]);
  w.line([["Payment Terms: Net 30", 360]], { gap: 24 });
  w.line([["Bill To:", 40]], { bold: true });
  w.line([["Sahyadri Constructions LLP", 40]]);
  w.line([["3rd Floor, Meridian Towers, FC Road, Pune 411004", 40]]);
  w.line([["GSTIN: 27ABFFS9087Q1ZP", 40]], { gap: 26 });
  header(w);
  items.forEach((item, i) => w.line([[String(i + 1), 40], [item.description, 65], [String(item.quantity), 330], [money(item.unit_price), 390], [money(item.amount), 480]], { size: 9 }));
  w.space(12);
  w.line([["Subtotal", 390], [money(subtotal), 480]]);
  w.line([["Discount", 390], [`-${money(discount)}`, 480]]);
  w.line([["IGST @ 18%", 390], [money(tax), 480]]);
  w.line([["Total", 390], [`INR ${money(total)}`, 470]], { bold: true });
  w.line([["Amount Due", 390], [`INR ${money(total)}`, 470]]);
  return {
    name: `invoice-${lines}-lines`,
    preset: "invoice",
    ...(await w.done()),
    expected: {
      invoice_number: "NW/2026-27/004518",
      invoice_date: "2026-11-14",
      due_date: "2026-12-14",
      purchase_order_number: "PO-77831",
      currency: "INR",
      vendor: { name: "Northwind Electricals & Hardware Pvt. Ltd.", address: "Plot 14, Phase II, Peenya Industrial Area, Bengaluru 560058", tax_id: "29AABCN4521K1Z7", email: "accounts@northwind-electricals.example", phone: "+91 80 5550 0142" },
      customer: { name: "Sahyadri Constructions LLP", address: "3rd Floor, Meridian Towers, FC Road, Pune 411004", tax_id: "27ABFFS9087Q1ZP" },
      line_items: items,
      subtotal,
      tax,
      discount,
      total,
      amount_due: total,
      payment_terms: "Net 30",
    },
  };
}

export async function receipt(): Promise<EvalDocument> {
  const items = [
    { description: "Masala Dosa", quantity: 2, amount: 240 },
    { description: "Filter Coffee", quantity: 3, amount: 135 },
    { description: "Idli Vada Combo", quantity: 1, amount: 110 },
    { description: "Mineral Water 1L", quantity: 2, amount: 60 },
  ];
  const subtotal = 545;
  const tax = 27.25;
  const tip = 50;
  const total = 622.25;
  const w = await Writer.create();
  w.line([["SAGAR RATNA RESTAURANT", 200]], { bold: true, size: 13, gap: 18 });
  w.line([["22 Residency Road, Bengaluru 560025", 195]]);
  w.line([["Tel: 080-5550-0199", 245]], { gap: 20 });
  w.line([["Bill No: 48213", 180], ["Date: 05/11/2026  20:47", 300]], { gap: 20 });
  w.line([["Item", 180], ["Qty", 330], ["Amount", 380]], { bold: true });
  for (const item of items) w.line([[item.description, 180], [String(item.quantity), 335], [money(item.amount), 380]]);
  w.space(6);
  w.line([["Sub Total", 180], [money(subtotal), 380]]);
  w.line([["GST 5%", 180], [money(tax), 380]]);
  w.line([["Tip", 180], [money(tip), 380]]);
  w.line([["TOTAL  Rs.", 180], [money(total), 380]], { bold: true, gap: 20 });
  w.line([["Paid by VISA card ending 4417", 180]]);
  w.line([["Loyalty points earned: 62", 180]]);
  w.line([["Thank you, visit again!", 180]]);
  return {
    name: "receipt",
    preset: "receipt",
    ...(await w.done()),
    expected: {
      merchant: { name: "Sagar Ratna Restaurant", address: "22 Residency Road, Bengaluru 560025", phone: "080-5550-0199" },
      date: "2026-11-05",
      time: "20:47",
      currency: "INR",
      items,
      subtotal,
      tax,
      tip,
      total,
      payment_method: "visa",
      card_last4: "4417",
    },
  };
}

/** A statement with 38 transactions on each page, so `pages` sets its length. Row dates have no year. */
export async function bankStatement(pages: number): Promise<EvalDocument> {
  const PER_PAGE = 38;
  const count = pages * PER_PAGE - 6; // the last page also holds the closing lines
  const next = sequence(pages);
  const payees = ["UPI/Swiggy", "NEFT/Acme Payroll", "ATM WDL Koramangala", "UPI/BigBasket", "IMPS/Rent Mr Rao", "POS/Reliance Fresh", "ACH/LIC Premium", "UPI/Uber India", "Interest Credit", "NEFT/Client Zenith Corp", "POS/Decathlon", "Bank Charges SMS"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const opening = 184250.75;
  let balance = opening;
  const transactions = Array.from({ length: count }, (_, i) => {
    const dayOfYear = Math.floor((i * 364) / count);
    const date = new Date(Date.UTC(2026, 0, 1 + dayOfYear));
    const payee = payees[Math.floor(next() * payees.length)]!;
    const credit = /Payroll|Interest|Client/.test(payee);
    const amount = round((credit ? 1 : -1) * (50 + Math.floor(next() * (credit ? 90000 : 9000)) + Math.floor(next() * 100) / 100));
    balance = round(balance + amount);
    return { date: date.toISOString().slice(0, 10), printed: `${String(date.getUTCDate()).padStart(2, "0")} ${months[date.getUTCMonth()]}`, description: `${payee}/${100000 + i}`, amount, balance };
  });

  const w = await Writer.create((writer) => {
    writer.line([["Meridian Bank Ltd.", 40], [`Page ${writer.pageNumber} of ${pages}`, 480]], { bold: true });
    writer.line([["Statement of account 004512098765 for Ms Ananya Krishnan", 40]], { size: 9, gap: 16 });
    writer.line([["Date", 40], ["Particulars", 95], ["Withdrawal", 330], ["Deposit", 410], ["Balance", 490]], { size: 9, bold: true });
  });
  w.line([["Statement period: 01 Jan 2026 to 31 Dec 2026     Currency: INR", 40]], { size: 9 });
  w.line([["Balance brought forward", 95], [money(opening), 490]], { size: 9 });
  transactions.forEach((t, i) => {
    if (i > 0 && (i + 2) % PER_PAGE === 0) w.newPage();
    w.line([[t.printed, 40], [t.description, 95], [t.amount < 0 ? money(-t.amount) : "", 330], [t.amount > 0 ? money(t.amount) : "", 410], [money(t.balance), 490]], { size: 9 });
  });
  w.space(8);
  w.line([["Closing balance as on 31 Dec 2026", 95], [money(balance), 490]], { size: 9, bold: true });
  return {
    name: `bank-statement-${pages}-pages`,
    preset: "bank_statement",
    ...(await w.done()),
    expected: {
      bank_name: "Meridian Bank Ltd.",
      account_holder: "Ms Ananya Krishnan",
      account_number: "004512098765",
      currency: "INR",
      period_start: "2026-01-01",
      period_end: "2026-12-31",
      opening_balance: opening,
      closing_balance: balance,
      transactions: transactions.map(({ printed: _printed, ...t }) => t),
    },
  };
}

export async function resume(): Promise<EvalDocument> {
  const w = await Writer.create();
  w.line([["Rohan Mehta", 40]], { size: 18, bold: true, gap: 24 });
  w.line([["rohan.mehta@example.com  |  +91 98200 55501  |  Mumbai, India", 40]], { gap: 20 });
  w.line([["Summary", 40]], { bold: true });
  w.paragraph("Backend engineer with nine years of experience building payment and logistics systems.");
  w.space();
  w.line([["Experience", 40]], { bold: true });
  w.line([["Senior Software Engineer, Finlytic Technologies", 40], ["Mar 2021 - Present", 420]], { bold: true });
  w.paragraph("Led the redesign of the settlement service, cutting reconciliation time from six hours to twenty minutes.");
  w.space(6);
  w.line([["Software Engineer, Cargowise Systems", 40], ["Jul 2017 - Feb 2021", 420]], { bold: true });
  w.paragraph("Built the shipment tracking API used by over two hundred carrier integrations.");
  w.space(6);
  w.line([["Associate Engineer, Brightpath Infotech", 40], ["2015 - 2017", 420]], { bold: true });
  w.paragraph("Maintained billing reports and automated the monthly invoice run.");
  w.space();
  w.line([["Education", 40]], { bold: true });
  w.line([["B.Tech in Computer Engineering, Veermata Jijabai Technological Institute", 40], ["2011 - 2015", 470]]);
  w.space();
  w.line([["Skills", 40]], { bold: true });
  w.line([["Java, Kotlin, PostgreSQL, Kafka, Kubernetes, AWS", 40]]);
  w.space();
  w.line([["Languages", 40]], { bold: true });
  w.line([["English, Hindi, Marathi", 40]]);
  w.space();
  w.line([["Certifications", 40]], { bold: true });
  w.line([["AWS Certified Solutions Architect - Associate (2022)", 40]]);
  return {
    name: "resume",
    preset: "resume",
    ...(await w.done()),
    expected: {
      name: "Rohan Mehta",
      email: "rohan.mehta@example.com",
      phone: "+91 98200 55501",
      location: "Mumbai, India",
      summary: "Backend engineer with nine years of experience building payment and logistics systems.",
      work_experience: [
        { company: "Finlytic Technologies", title: "Senior Software Engineer", start_date: "2021-03", end_date: "present", description: "Led the redesign of the settlement service, cutting reconciliation time from six hours to twenty minutes." },
        { company: "Cargowise Systems", title: "Software Engineer", start_date: "2017-07", end_date: "2021-02", description: "Built the shipment tracking API used by over two hundred carrier integrations." },
        { company: "Brightpath Infotech", title: "Associate Engineer", start_date: "2015", end_date: "2017", description: "Maintained billing reports and automated the monthly invoice run." },
      ],
      education: [{ institution: "Veermata Jijabai Technological Institute", degree: "B.Tech", field: "Computer Engineering", start_date: "2011", end_date: "2015" }],
      skills: ["Java", "Kotlin", "PostgreSQL", "Kafka", "Kubernetes", "AWS"],
      languages: ["English", "Hindi", "Marathi"],
      certifications: ["AWS Certified Solutions Architect - Associate (2022)"],
    },
  };
}

/** Each page of the PDF as a picture with no text behind it, like a scan. Needs macOS `sips`. */
export async function scanned(doc: EvalDocument, workDir: string): Promise<EvalDocument> {
  const { execFileSync } = await import("node:child_process");
  const { readFileSync, writeFileSync } = await import("node:fs");
  const { degrees } = await import("pdf-lib");
  const source = await PDFDocument.load(doc.file);
  const scan = await PDFDocument.create();
  for (let i = 0; i < source.getPageCount(); i++) {
    const single = await PDFDocument.create();
    single.addPage((await single.copyPages(source, [i]))[0]!);
    writeFileSync(`${workDir}/scan-${i}.pdf`, await single.save());
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "55", "-Z", "1500", `${workDir}/scan-${i}.pdf`, "--out", `${workDir}/scan-${i}.jpg`], { stdio: "ignore" });
    const image = await scan.embedJpg(readFileSync(`${workDir}/scan-${i}.jpg`));
    scan.addPage([595, 842]).drawImage(image, { x: 14, y: 4, width: 580, height: 821, rotate: degrees(1.2) });
  }
  return { ...doc, name: `${doc.name}-scanned`, file: Buffer.from(await scan.save()) };
}
