# Presets

A preset is a ready-made schema for one kind of document, with reading rules written for it. Send its name as the `schema` field.

This page is generated from the code with `npx tsx scripts/export-presets.ts` in `api`. Every field can come back as `null` when the document does not show it.

| Preset | Version | Checks its own sums |
|---|---|---|
| [`invoice`](#invoice) | 1 | Yes |
| [`receipt`](#receipt) | 1 | Yes |
| [`bank_statement`](#bank_statement) | 1 | Yes |
| [`resume`](#resume) | 1 | No |
| [`id_document`](#id_document) | 1 | No |
| [`contract`](#contract) | 1 | No |
| [`payslip`](#payslip) | 1 | Yes |
| [`bill_of_lading`](#bill_of_lading) | 1 | No |

## invoice

| Field | Type |
|---|---|
| `invoice_number` | string |
| `invoice_date` | date |
| `due_date` | date |
| `purchase_order_number` | string |
| `currency` | string |
| `vendor` | object |
| `vendor.name` | string |
| `vendor.address` | string |
| `vendor.tax_id` | string |
| `vendor.email` | string |
| `vendor.phone` | string |
| `customer` | object |
| `customer.name` | string |
| `customer.address` | string |
| `customer.tax_id` | string |
| `line_items` | list |
| `line_items[].description` | string |
| `line_items[].quantity` | number |
| `line_items[].unit_price` | number |
| `line_items[].amount` | number |
| `subtotal` | number |
| `tax` | number |
| `discount` | number |
| `total` | number |
| `amount_due` | number |
| `payment_terms` | string |

## receipt

| Field | Type |
|---|---|
| `merchant` | object |
| `merchant.name` | string |
| `merchant.address` | string |
| `merchant.phone` | string |
| `date` | date |
| `time` | string |
| `currency` | string |
| `items` | list |
| `items[].description` | string |
| `items[].quantity` | number |
| `items[].amount` | number |
| `subtotal` | number |
| `tax` | number |
| `tip` | number |
| `total` | number |
| `payment_method` | string |
| `card_last4` | string |

## bank_statement

| Field | Type |
|---|---|
| `bank_name` | string |
| `account_holder` | string |
| `account_number` | string |
| `currency` | string |
| `period_start` | date |
| `period_end` | date |
| `opening_balance` | number |
| `closing_balance` | number |
| `transactions` | list |
| `transactions[].date` | date |
| `transactions[].description` | string |
| `transactions[].amount` | number |
| `transactions[].balance` | number |

## resume

| Field | Type |
|---|---|
| `name` | string |
| `email` | string |
| `phone` | string |
| `location` | string |
| `summary` | string |
| `work_experience` | list |
| `work_experience[].company` | string |
| `work_experience[].title` | string |
| `work_experience[].start_date` | string |
| `work_experience[].end_date` | string |
| `work_experience[].description` | string |
| `education` | list |
| `education[].institution` | string |
| `education[].degree` | string |
| `education[].field` | string |
| `education[].start_date` | string |
| `education[].end_date` | string |
| `skills` | list of string |
| `languages` | list of string |
| `certifications` | list of string |

## id_document

| Field | Type |
|---|---|
| `document_type` | string |
| `document_number` | string |
| `first_name` | string |
| `last_name` | string |
| `full_name` | string |
| `date_of_birth` | date |
| `sex` | string |
| `nationality` | string |
| `issuing_country` | string |
| `issue_date` | date |
| `expiry_date` | date |
| `address` | string |
| `mrz` | string |

## contract

| Field | Type |
|---|---|
| `title` | string |
| `contract_type` | string |
| `parties` | list |
| `parties[].name` | string |
| `parties[].role` | string |
| `parties[].address` | string |
| `effective_date` | date |
| `end_date` | date |
| `term` | string |
| `renewal_terms` | string |
| `termination_terms` | string |
| `governing_law` | string |
| `payment_terms` | string |
| `total_value` | number |
| `currency` | string |
| `signatories` | list |
| `signatories[].name` | string |
| `signatories[].title` | string |
| `signatories[].party` | string |
| `signatories[].date_signed` | date |

## payslip

| Field | Type |
|---|---|
| `employer` | object |
| `employer.name` | string |
| `employer.address` | string |
| `employee` | object |
| `employee.name` | string |
| `employee.employee_id` | string |
| `employee.designation` | string |
| `employee.tax_id` | string |
| `pay_period_start` | date |
| `pay_period_end` | date |
| `pay_date` | date |
| `currency` | string |
| `earnings` | list |
| `earnings[].label` | string |
| `earnings[].amount` | number |
| `deductions` | list |
| `deductions[].label` | string |
| `deductions[].amount` | number |
| `gross_pay` | number |
| `total_deductions` | number |
| `net_pay` | number |
| `year_to_date` | object |
| `year_to_date.gross` | number |
| `year_to_date.deductions` | number |
| `year_to_date.net` | number |

## bill_of_lading

| Field | Type |
|---|---|
| `bl_number` | string |
| `booking_number` | string |
| `shipper` | object |
| `shipper.name` | string |
| `shipper.address` | string |
| `consignee` | object |
| `consignee.name` | string |
| `consignee.address` | string |
| `notify_party` | object |
| `notify_party.name` | string |
| `notify_party.address` | string |
| `carrier` | string |
| `vessel` | string |
| `voyage_number` | string |
| `port_of_loading` | string |
| `port_of_discharge` | string |
| `place_of_receipt` | string |
| `place_of_delivery` | string |
| `containers` | list |
| `containers[].container_number` | string |
| `containers[].seal_number` | string |
| `containers[].type` | string |
| `goods` | list |
| `goods[].description` | string |
| `goods[].packages` | number |
| `goods[].package_type` | string |
| `goods[].gross_weight` | number |
| `goods[].weight_unit` | string |
| `goods[].volume` | number |
| `goods[].volume_unit` | string |
| `freight_terms` | string |
| `number_of_originals` | integer |
| `issue_date` | date |
| `issue_place` | string |

## Checks

Presets marked above compare the numbers they read, for example line items against the subtotal on an invoice. When they disagree the response carries a `warnings` entry with a code, a message and the fields involved. A warning never changes the data.
