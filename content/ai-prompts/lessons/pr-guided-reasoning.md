---
title: Guided Reasoning
kind: theory_practice
xp: 10
---
=== theory
"Think step by step" lets the model choose its own steps. When you know **how an expert would approach the problem**, you can guide the reasoning by listing the steps to consider:
```text
Before recommending a laptop, think through these steps:
1. List the user's must-have requirements from their message.
2. Rule out any option that misses a must-have.
3. Compare the remaining options on price and battery life.
4. Pick one and note any trade-off the user should know about.
Then give your recommendation in two sentences.
```
This is called **guided chain-of-thought**. It is useful when:
- the task has a known method (a checklist, a grading rubric, a diagnosis procedure),
- you want consistent reasoning across many requests.

There is a balance: for models with built-in thinking, high-level guidance ("think carefully about the trade-offs") often works as well as or better than a rigid script. Use detailed steps when the *method itself* matters.
=== task
Write a prompt that asks Claude to decide whether a **customer qualifies for a refund**, given the setup's `CASE`. Include:
1. `{{CASE}}` inside a tag.
2. **At least 3 numbered reasoning steps** for the model to work through.
3. Words that make clear the steps come **before** the decision (e.g. "before deciding", "first", "then").
4. A request for the final **decision** (approve / deny / refund decision).
=== hint
"Before deciding, work through these steps: 1. ... 2. ... 3. ... Then state your decision: approve or deny, with one sentence of reasoning."
=== starter
Should this customer get a refund? {{CASE}}
=== setup
==> CASE <==
Purchase: wireless headphones, 129 euros, bought 41 days ago. Policy: refunds within 30 days, or within 1 year if the product is faulty. Customer says the right side has crackled since day one.
=== solution
Decide whether the customer in <case> tags qualifies for a refund.

Before deciding, work through these steps:
1. Identify the purchase date and how many days have passed.
2. Check which part of the policy applies: the standard 30-day window or the faulty-product rule.
3. Decide whether the customer's description counts as a fault.
4. Note any information that is missing.

Then state your decision as "approve" or "deny", followed by a one-sentence reason.

<case>
{{CASE}}
</case>
=== tests
expr | {{CASE}} sits inside a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*CASE\s*\}\}\s*<\/\1>/.test($text())
expr | At least 3 numbered reasoning steps | $numbered() >= 3
expr | Makes clear the steps come before the decision | $has(/before (deciding|answering|you decide|you answer|giving|making)|first,|then /i)
expr | Asks for a final decision | $has(/decision|decide|approve|deny/i)
