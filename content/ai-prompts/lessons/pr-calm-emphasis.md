---
title: Calm Instructions Beat Shouting
kind: theory_practice
xp: 10
---
=== theory
Older prompts are often full of capital letters: `YOU MUST ALWAYS`, `NEVER EVER`, `CRITICAL!!!`. That was a workaround for older models that sometimes ignored instructions.

Newer Claude models follow instructions closely, so heavy emphasis tends to backfire: the model can **overreact** and apply a rule too broadly or too rigidly. Anthropic's guidance for recent models is to dial aggressive language back to normal phrasing.

Shouty:
```text
CRITICAL: You MUST NEVER mention competitors. ALWAYS be POSITIVE!!!
```
Calm and clear, with a reason:
```text
Please don't compare us with other companies by name, because we can't verify claims about their products.
Keep a warm, positive tone.
```
Also prefer telling the model **what to do** rather than only what not to do ("Write in plain sentences" instead of "Don't use markdown").

The checker counts emphatic all-caps words such as MUST, NEVER, ALWAYS, IMPORTANT and CRITICAL. Acronyms like JSON or API are fine.
=== task
Rewrite the starter in calm, normal language **without any emphatic all-caps words**, while keeping all three rules:
1. Replies stay under **100 words**.
2. No medical diagnoses: suggest seeing a **doctor** (or pharmacist, professional) instead.
3. A friendly tone.

Add a **reason** for at least one rule (`because`, `so that`, `since`).
=== hint
"Keep replies under 100 words so they fit in the app's chat bubble. Don't diagnose conditions, because you can't examine the user; suggest they see a doctor instead."
=== starter
You are a health app helper.
IMPORTANT: You MUST ALWAYS keep replies under 100 words!!!
NEVER EVER give a diagnosis. ALWAYS tell them to see a doctor.
Be FRIENDLY at ALL times.
=== solution
You are a helper inside a health and fitness app.
Keep replies under 100 words so they fit in the app's chat window.
Don't give diagnoses, because you can't examine the user; if they describe symptoms, suggest they see a doctor or pharmacist.
Use a warm, friendly tone.
=== tests
expr | No emphatic all-caps words (MUST, NEVER, ALWAYS, IMPORTANT...) | $shouting().length === 0
expr | Keeps the length rule (under 100 words) | $has(/100\s*words/i)
expr | Keeps the no-diagnosis rule and points to a professional | $has(/diagnos/i) && $has(/doctor|pharmacist|professional|clinician|\bgp\b/i)
expr | Keeps the friendly tone | $has(/friendly|warm|kind|polite|supportive/i)
expr | Gives a reason for at least one rule | $has(/\b(because|so that|since|so)\b/i)
