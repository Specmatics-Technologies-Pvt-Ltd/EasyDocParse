import { product } from "./content";

export type LegalSection = { id: string; title: string; paragraphs?: string[]; points?: string[]; after?: string[] };

export const legalUpdated = "12 December 2026";
const company = product.legalName;

export const terms: LegalSection[] = [
  {
    id: "agreement",
    title: "1. The agreement",
    paragraphs: [
      `These terms are an agreement between you and ${company}, a company based in Gurgaon, India ("we", "us"). They cover the EasyDocParse website, dashboard, playground and API (together, "the service").`,
      "By creating an account or using the service you accept these terms. If you use the service for a company or another organisation, you accept them on its behalf and confirm that you are allowed to.",
    ],
  },
  {
    id: "account",
    title: "2. Your account and API keys",
    points: [
      "You sign in with Google, GitHub or a code sent to your email. Keep access to that sign-in method secure.",
      "API keys are secret. You are responsible for everything done with your keys. If a key may have been exposed, revoke it in the dashboard straight away.",
      "We may revoke a key that appears to have been exposed, and will email you when we do.",
      "Give us accurate account details, and use one free account per person or organisation.",
    ],
  },
  {
    id: "plans",
    title: "3. Plans and limits",
    paragraphs: [
      "The free plan includes a monthly and a daily number of pages, shown on the pricing page. When a limit is reached, requests are refused until it resets. The free plan needs no card and never bills.",
      "Paid plans are monthly subscriptions, at the prices on the pricing page. They are sold through Paddle.com, our reseller and Merchant of Record: Paddle takes the payment, adds any sales tax or VAT that applies where you are, and sends your receipts. Paddle's own terms for buyers apply to the payment. The price and billing period are shown before you pay, and a plan renews each month until you cancel.",
      "We may change the limits of the free plan. We will announce a reduction on the website before it takes effect.",
    ],
  },
  {
    id: "documents",
    title: "4. Your documents and results",
    paragraphs: [
      "You keep all rights to the documents you send and to the data extracted from them. You give us permission to process them only as needed to provide the service to you.",
      "You confirm that you have the right to send each document, including any personal information in it, and that sending it to us is lawful where you are.",
      "How we handle documents and results, and for how long, is set out in the privacy policy.",
    ],
  },
  {
    id: "acceptable-use",
    title: "5. Acceptable use",
    paragraphs: ["You agree not to:"],
    points: [
      "send documents you have no right to process, or use the service to break the law or someone else's rights;",
      "try to get around plan limits, rate limits or access controls, including by creating several free accounts;",
      "probe, attack or overload the service, or try to reach another customer's data;",
      "resell the service as your own without our written agreement. Building your own product on top of the API is welcome.",
    ],
    after: ["We may suspend an account that breaks these rules. Where it is reasonable, we will contact you first."],
  },
  {
    id: "accuracy",
    title: "6. Accuracy of results",
    paragraphs: [
      "The service reads documents with AI models. Results can be wrong or incomplete, and the same document can give a different result on a second run. Sources and warnings are there to help you check, but they do not guarantee that a value is correct.",
      "You are responsible for reviewing results before relying on them, above all for financial, legal, medical, identity or employment decisions. The service is not a substitute for professional advice.",
    ],
  },
  {
    id: "availability",
    title: "7. Availability and changes",
    paragraphs: [
      "We work to keep the service available, but we do not promise that it will be uninterrupted or free of errors, and we offer no service-level commitment at this stage.",
      "We may change or remove features. If we make a change that breaks existing integrations, such as removing an endpoint or a preset version, we will announce it on the website in advance.",
    ],
  },
  {
    id: "our-rights",
    title: "8. Our rights",
    paragraphs: [
      "The service, its website and its documentation belong to us. These terms give you the right to use the service, not ownership of it. Feedback you choose to send may be used by us without obligation to you.",
    ],
  },
  {
    id: "warranty",
    title: "9. No warranty",
    paragraphs: [
      'The service is provided "as is" and "as available". To the extent the law allows, we give no warranties, express or implied, including warranties of merchantability, fitness for a particular purpose and non-infringement.',
    ],
  },
  {
    id: "liability",
    title: "10. Limit of liability",
    paragraphs: [
      "To the extent the law allows, we are not liable for indirect or consequential loss, lost profit, lost data, or loss caused by relying on a result of the service.",
      "Our total liability to you for all claims connected with the service is limited to the amount you paid us for it in the three months before the claim arose, or 100 US dollars if that is greater.",
      "Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    id: "ending",
    title: "11. Ending the agreement",
    paragraphs: [
      "You can stop using the service at any time, and can ask us to delete your account by writing to us. We may suspend or close an account that breaks these terms, or close the service with reasonable notice on the website.",
      "When an account is closed, its API keys stop working and its stored results are deleted as described in the privacy policy.",
    ],
  },
  {
    id: "law",
    title: "12. Governing law",
    paragraphs: [
      "These terms are governed by the laws of India. The courts at Gurugram, Haryana have jurisdiction over any dispute, unless the law where you live gives you a right that cannot be removed by agreement.",
    ],
  },
  {
    id: "changes",
    title: "13. Changes to these terms",
    paragraphs: [
      "We may update these terms. The date at the top shows the latest version. If a change is significant, we will email account holders or announce it on the website before it takes effect. Continuing to use the service after that means you accept the new terms.",
    ],
  },
];

export const privacy: LegalSection[] = [
  {
    id: "who",
    title: "1. Who we are",
    paragraphs: [
      `EasyDocParse is run by ${company}, based in Gurgaon, India. This policy explains what personal information we handle when you use the website, dashboard, playground and API, and what we do with it.`,
      "It covers two things: information about you as our customer, and the documents you send through the service, which may contain information about other people.",
    ],
  },
  {
    id: "account-data",
    title: "2. Information about you",
    points: [
      "Account: your email address and, if your sign-in provider gives it, your name. You sign in with Google, GitHub or a code sent to your email. We never see or store a password.",
      "API keys: only a hash of each key, its name, its first characters, and when it was created and last used.",
      "Usage: how many pages each request used, and when, for plan limits and future billing.",
      "Emails we send you: the recipient, subject and whether sending worked. We do not keep the content.",
      "Messages you send through the contact form: your name, email address and message, delivered to our team inbox.",
      "Technical logs: our hosting records requests, including IP address, time and address requested, for security and fault-finding. These logs are kept for 30 days.",
    ],
    after: ["We do not buy information about you, and we do not sell or rent yours to anyone."],
  },
  {
    id: "documents",
    title: "3. Documents you send",
    points: [
      "A document sent for an immediate result is held in memory while it is read and is not stored.",
      "A document sent for background reading is stored only until it has been read, then deleted.",
      "The result (the extracted data, the source text for each value, and any warnings) is stored so that you can fetch it, and can be fetched for 7 days.",
      "We do not use your documents or results to train models, and we do not look at them, except where you ask us to investigate a problem with a specific document.",
    ],
    after: [
      "If your documents contain personal information about other people, you decide why and how it is processed and we process it only on your instructions, to provide the service. You are responsible for having the right to send it.",
    ],
  },
  {
    id: "use",
    title: "4. What we use information for",
    points: [
      "To provide the service: sign you in, check your API keys, read your documents and return results.",
      "To apply plan limits and, once paid plans open, to bill.",
      "To send service emails: a welcome, a notice when an API key is created or revoked, and notices when you approach or reach your plan's limit.",
      "To keep the service secure and to find and fix faults.",
      "To answer you when you write to us.",
    ],
    after: ["We do not send marketing email. The website uses Google Tag Manager to measure visits, as described under Cookies below."],
  },
  {
    id: "providers",
    title: "5. Companies that process data for us",
    paragraphs: ["We use a small number of providers to run the service. Each handles only what its job needs."],
    points: [
      "Microsoft Azure: hosts the service and its database in the United States (Central US region), and provides the AI models that read documents through Azure OpenAI. Documents are sent to those models to be read. Depending on the type of document, the model may process it in a Microsoft data centre in the United States or in another Azure region worldwide. Microsoft's terms for Azure OpenAI state that customer data is not used to train its models. Under those terms Microsoft may keep content sent to the models for a limited time to detect abuse of its service.",
      "WorkOS: runs sign-in. It receives your email address and, when you choose Google or GitHub, the basic profile those services share.",
      "Google and GitHub: only if you choose to sign in with them.",
      "Google Tag Manager: loads the measurement tags we use to count visits to the website. When a page loads, Google receives your IP address, browser details and the address of the page.",
      "Paddle: sells our paid plans as Merchant of Record. When you buy a plan, Paddle receives your email address, billing country and payment details, and tells us which plan you bought. We never see or store your card number.",
      "Resend: delivers the emails we send, so it receives your email address and the content of those emails.",
      "Cloudflare: answers DNS lookups for our domain names. Your traffic to the service does not pass through it.",
    ],
    after: ["Using these providers means your information is processed outside India, and may be outside your own country."],
  },
  {
    id: "cookies",
    title: "6. Cookies",
    paragraphs: [
      "The website sets only the cookies needed for sign-in: a short-lived one while you are signing in, and a session cookie that keeps you signed in for up to 30 days or until you sign out. Scripts on the page cannot read the session cookie. In addition, the website loads Google Tag Manager, and the measurement tags it loads may set cookies of their own to tell visits apart. You can block these in your browser without affecting sign-in.",
    ],
  },
  {
    id: "retention",
    title: "7. How long we keep things",
    points: [
      "Uploaded documents: not kept after they have been read.",
      "Results: available for 7 days.",
      "Account details, API key records and usage counts: while your account is open.",
      "Technical logs: 30 days.",
      "Database backups: 7 days.",
    ],
    after: ["When you ask us to delete your account, we delete its account details, keys, usage records and stored results. Copies in backups and logs fall away within the periods above."],
  },
  {
    id: "security",
    title: "8. Security",
    paragraphs: [
      "The service is reached over HTTPS only. API keys and session tokens are stored as hashes. The database has no public address. Each result can be fetched only by the account that created it. More detail is on the security and data page.",
      "No system is perfectly secure. If we learn of a breach that affects your information, we will tell you without undue delay.",
    ],
  },
  {
    id: "rights",
    title: "9. Your choices and rights",
    paragraphs: [
      `You can ask us for a copy of the information we hold about you, ask us to correct it, or ask us to delete your account. Depending on where you live, the law may give you further rights. Write to ${product.email} from the address on your account and we will answer within 30 days.`,
      "You can revoke API keys and sign out at any time in the dashboard.",
    ],
  },
  {
    id: "children",
    title: "10. Children",
    paragraphs: ["The service is for developers and businesses. It is not meant for anyone under 18, and we do not knowingly collect their information."],
  },
  {
    id: "changes",
    title: "11. Changes and contact",
    paragraphs: [
      `We may update this policy. The date at the top shows the latest version, and we will announce significant changes on the website or by email. Questions about privacy go to ${product.email}.`,
    ],
  },
];

export const refunds: LegalSection[] = [
  {
    id: "summary",
    title: "1. In short",
    paragraphs: [
      "Paid plans are monthly subscriptions. You can cancel at any time. A payment already made is not refunded, except in the cases listed below. The free plan never bills, so nothing on it needs a refund.",
      "Payments are taken by Paddle.com, our reseller and Merchant of Record. Refunds are made through Paddle to the payment method you used.",
    ],
  },
  {
    id: "cancel",
    title: "2. Cancelling",
    points: [
      "You can cancel a paid plan at any time from your dashboard, or by writing to us.",
      "After you cancel, the plan keeps working until the end of the month you have paid for. It does not renew, and your account then returns to the free plan.",
      "Your account, API keys and results are not deleted when you cancel a plan.",
    ],
  },
  {
    id: "refunds",
    title: "3. When we refund",
    paragraphs: ["We refund a payment in full when:"],
    points: [
      "you were charged twice for the same month, or charged after you had cancelled;",
      "you were charged a different amount from the price shown when you subscribed;",
      "the service was unavailable to you for most of the month you paid for, because of a fault on our side.",
    ],
    after: ["We do not refund a month because the plan was not used, or was used less than expected."],
  },
  {
    id: "how",
    title: "4. How to ask",
    paragraphs: [
      `Write to ${product.email} from the address on your account, within 30 days of the payment, and tell us which payment it is. We answer within 5 working days. An approved refund goes back to the card or method you paid with; your bank may take 5 to 10 working days to show it.`,
    ],
  },
  {
    id: "extra-pages",
    title: "5. Pages beyond your plan",
    paragraphs: ["Charges for pages used beyond a plan's included amount are for work already done and are not refunded, unless they were charged in error."],
  },
];
