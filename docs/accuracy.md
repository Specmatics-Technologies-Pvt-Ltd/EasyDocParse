# Accuracy

The same figures are published at [easydocparse.com/accuracy](https://easydocparse.com/accuracy).
They change only when the test is run again.

## Results

Measured on 7 December 2026 with the Azure OpenAI engine. Each row is one run, not an average.

| Document | Kind | Pages | Values right | Share | Seconds |
|---|---|---|---|---|---|
| Invoice, 46 line items | Text PDF | 2 | 203 of 203 | 100% | 22 |
| Receipt | Text PDF | 1 | 24 of 24 | 100% | 19 |
| Resume | Text PDF | 1 | 35 of 35 | 100% | 10 |
| Bank statement | Text PDF | 12 | 1,808 of 1,808 | 100% | 83 |
| Bank statement | Text PDF | 40 | 6,063 of 6,064 | 99.98% | 125 |
| Bank statement | Text PDF | 120 | 18,224 of 18,224 | 100% | 283 |
| Invoice, 46 line items | Scan | 2 | 203 of 203 | 100% | 15 |
| Receipt | Scan | 1 | 23 of 24 | 95.83% | 10 |
| Resume | Scan | 1 | 35 of 35 | 100% | 6 |
| Bank statement | Scan | 12 | 1,648 of 1,808 | 91.15% | 77 |

28,428 values were checked in all.

## Method

- **Documents with known answers.** A script builds each test document from data it also keeps, so
  there is an exact right answer for every field.
- **The real reading code.** Each document goes through the same code and model as the hosted API,
  including the page-by-page reading of long documents.
- **Every value is scored.** A value counts as right only if it matches. Text is compared without
  regard to capital letters or extra spaces; numbers must agree to within half a cent. A missing
  row or a date in the wrong year is a miss.
- **Scans are made the hard way.** Each page is turned into a picture first, so the model has no
  text layer to lean on.

## Limits of this test

- These are documents we generated, with clean layouts. Real documents have stamps, handwriting,
  skewed photos and unusual layouts. Expect lower numbers on those, and test with your own.
- Four presets have been measured: invoice, receipt, bank statement and resume. ID document,
  contract, payslip and bill of lading are built but not yet measured.
- Dense tables in scans are the weak spot. On the scanned 12-page statement, most misses came from
  rows that slipped out of position; the scoring compares row by row, so one slipped row marks the
  rows after it as wrong too.
- The model can give a different answer on a second run.
- Only the Azure OpenAI engine was measured.

## Run it yourself

The test uses the Azure OpenAI settings in `.env`. Each run calls the model and costs money.

```bash
cd api
npx tsx eval/run.ts                    # every document
npx tsx eval/run.ts invoice            # only documents whose name contains "invoice"
npx tsx eval/run.ts --scan             # also the scanned versions, for documents of up to 12 pages
npx tsx eval/run.ts --deployment NAME  # another model deployment
npx tsx eval/run.ts --save DIR         # keep the generated PDFs
```

It prints, for each document, how many values came back right, the time taken and the token cost.
Run it before changing the prompt, the model or how documents are split. The documents are defined
in `api/eval/documents.ts`.
