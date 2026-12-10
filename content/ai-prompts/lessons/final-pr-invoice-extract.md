---
title: Final Challenge: Invoice Data Extraction
kind: mastery
xp: 25
gems: 5
---
=== theory
**Brief.** An accounts team receives invoices as plain text pasted from emails and PDFs. They want a prompt that turns each invoice into JSON for their bookkeeping script. Invoices vary a lot (some have no due date, some use different currencies), and the script breaks if a key is missing or if the model guesses a value that is not on the invoice.
=== task
Write a prompt that:
1. Lists **at least 4 exact JSON keys** in a skeleton (`"key":` entries).
2. Says to use **null** for any value not on the invoice (no guessing).
3. Asks for **only** the JSON (no other text).
4. Includes **at least 2 examples** inside `<examples>`, each with `<input>` and `<output>` tags, and at least one example shows a `null` value.
5. Puts `{{INVOICE}}` in its own tag **after** the examples.
6. Keeps tags balanced.
=== hint
Instructions with the skeleton and the null rule, then the `<examples>` block (one example with a missing due date producing `null`), then `<invoice>{{INVOICE}}</invoice>`.
=== starter
Turn this invoice into JSON: {{INVOICE}}
=== setup
==> INVOICE <==
INVOICE #A-2291 from Brightline Printing Ltd. Date: 2 Feb 2026. 500 flyers, 120.00 GBP. VAT 24.00 GBP. Total due 144.00 GBP.
=== solution
Extract the invoice data into JSON for our bookkeeping script. Reply with only the JSON object, no other text, using exactly these keys:
{
  "invoice_number": string,
  "supplier": string,
  "invoice_date": "YYYY-MM-DD",
  "due_date": "YYYY-MM-DD",
  "currency": three-letter code,
  "total": number
}
If a value is not on the invoice, use null. Do not guess.

<examples>
<example>
<input>Invoice 0042, Green Leaf Catering, issued 3 March 2026, due 2 April 2026. Total EUR 450.</input>
<output>{"invoice_number": "0042", "supplier": "Green Leaf Catering", "invoice_date": "2026-03-03", "due_date": "2026-04-02", "currency": "EUR", "total": 450}</output>
</example>
<example>
<input>Bill from Swift Couriers, 10 Jan 2026: 3 deliveries, $36 total.</input>
<output>{"invoice_number": null, "supplier": "Swift Couriers", "invoice_date": "2026-01-10", "due_date": null, "currency": "USD", "total": 36}</output>
</example>
</examples>

<invoice>
{{INVOICE}}
</invoice>
=== tests
expr | Lists at least 4 exact keys | $count(/"[A-Za-z_]\w*"\s*:/, $instructions()) >= 4
expr | Uses null for missing values | $has(/\bnull\b/i, $instructions())
expr | Asks for only the JSON | $has(/only (a |the |valid )?(json|object)|no other text|nothing else|no (extra|additional) text/i)
expr | At least 2 examples, each with <input> and <output> | $tagAll("example").length >= 2 && $tagAll("example").every(function (e) { return /<input(\s[^>]*)?>[\s\S]*?<\/input>/i.test(e) && /<output(\s[^>]*)?>[\s\S]*?<\/output>/i.test(e); }) && $tag("examples") !== null
expr | An example shows a null value | $tagAll("output").some(function (o) { return /\bnull\b/.test(o); })
expr | {{INVOICE}} is in its own tag after the examples | $pos("{{INVOICE}}") > $pos("</examples>") && $pos("</examples>") !== -1 && /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*INVOICE\s*\}\}\s*<\/\1>/.test($text())
expr | All tags are balanced | $balanced()
