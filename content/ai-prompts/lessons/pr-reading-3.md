---
title: Reading a Weak Prompt: The Inventive FAQ Bot
kind: theory_practice
xp: 10
---
=== theory
**The situation.** A gym chain answers member questions with this prompt:
```text
Answer this member question: {{QUESTION}}
Here is some info that might help: {{POLICIES}}
```
**Symptoms reported:**
- A member was told they could freeze their membership "for up to 6 months". The policy says 3.
- When the policies do not mention something (towel service), the bot invents an answer.
- Answers never say where the information came from, so staff cannot check them.

**Diagnosis.** The policies are framed as optional ("might help"), so the model mixes them with general knowledge. There is no permission to say "I don't know", no request for evidence, and the question comes *before* the long document.
=== task
Fix the prompt:
1. `{{POLICIES}}` in a tag **first**, `{{QUESTION}}` in a tag **last**.
2. Answer **only** from the policies (`only` / `solely` / `based on`).
3. Allow "I don't know" / "the policies don't say", and say what to do then (e.g. ask staff at the front desk).
4. Ask for a **quote** or citation from the policies to support the answer.
=== hint
Reuse the Long Documents chapter: documents first, quote then answer, permission to say you don't know, question last.
=== starter
Answer this member question: {{QUESTION}}
Here is some info that might help: {{POLICIES}}
=== setup
==> POLICIES <==
Memberships can be frozen once per year for up to 3 months. Guest passes: members on the Plus plan get 2 per month. Lockers are free; padlocks are sold at reception for 6 euros.
==> QUESTION <==
Do you provide towels, and can I freeze my membership for the summer (4 months)?
=== solution
<policies>
{{POLICIES}}
</policies>

Answer the member's question using only the policies above.
Quote the sentence from the policies that supports each part of your answer.
If the policies don't say, tell the member you don't know and suggest asking staff at the front desk.

<question>
{{QUESTION}}
</question>
=== tests
expr | {{POLICIES}} is in a tag and comes first | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*POLICIES\s*\}\}\s*<\/\1>/.test($text()) && $pos("{{POLICIES}}") < $pos("{{QUESTION}}")
expr | {{QUESTION}} is in a tag at the end | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*QUESTION\s*\}\}\s*<\/\1>\s*$/.test($text())
expr | Answers only from the policies | $has(/\bonly\b|solely|based on/i, $instructions())
expr | Allows "I don't know" | $has(/(don't|do not|doesn't|does not) know|(don't|do not|doesn't|does not) (say|contain|cover|mention)|not (in|covered|mentioned)|unsure|not sure/i, $instructions())
expr | Says what to do then | $has(/staff|desk|reception|contact|email|team|support/i, $instructions())
expr | Asks for a quote or citation | $has(/quot|cite|citation|source/i, $instructions())
