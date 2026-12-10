---
title: The Parts of a Good Prompt
kind: theory_practice
xp: 10
---
=== theory
Most strong prompts contain the same few parts. You do not need all of them every time, but checking for them is a quick way to improve a prompt:

| Part | Question it answers | Example |
|---|---|---|
| **Task** | What should the model do? | "Write a product description..." |
| **Context** | What background does it need? | "...for our refillable steel water bottle, sold to hikers." |
| **Audience** | Who will read the result? | "Readers are outdoor enthusiasts, not engineers." |
| **Format** | What shape should the answer take? | "Two short paragraphs, then three bullet points." |
| **Length** | How long? | "Under 120 words." |

A model only knows what is in the prompt (plus its general training). It does not know your company, your readers, or how the answer will be used unless you say so. Missing parts force it to guess, and its guesses will be generic.
=== task
Rewrite the starter so it asks for a **product description of a reusable coffee cup**. Include all five parts:
1. The **task** (write a product description).
2. **Context** about the product (at least one concrete detail, such as material or capacity).
3. The **audience** (use the word `audience`, `readers` or `customers`).
4. The **format** (paragraphs, bullet points, a list...).
5. The **length** (for example "under 100 words" or "3 sentences").
=== hint
Write one sentence per part. For the length, include a number with a unit, such as `under 100 words` or `two paragraphs`.
=== starter
Write a product description for a cup.
=== solution
Write a product description for our reusable coffee cup for the shop's website.
Context: the cup is made of bamboo fibre, holds 350 ml, has a leak-proof lid and is dishwasher safe.
Audience: commuters who buy coffee every morning and want to cut down on paper cups.
Format: one short paragraph followed by three bullet points listing the key features.
Length: under 100 words in total.
=== tests
expr | States the task (a product description) | $has(/description/i)
expr | Gives context: at least one concrete product detail (a material or a size/capacity) | $has(/\b\d+\s*(ml|oz|ounces|litres?|liters?|cl)\b|bamboo|steel|glass|ceramic|plastic|silicone|cork|porcelain/i)
expr | Names the audience | $has(/audience|readers|customers/i)
expr | Describes the format | $format().some(function (f) { return ["bullets", "prose", "numbered list", "table", "json", "markdown"].indexOf(f) !== -1; })
expr | Sets a length | $format().indexOf("length") !== -1
