---
title: Reading a Weak Prompt: The Vague Summary
kind: theory_practice
xp: 10
---
=== theory
In this chapter you diagnose real-world prompts that "work" but give poor results. Each lesson describes the **symptoms** a team saw; your job is to find the **cause** in the prompt and fix it.

**The situation.** A company newsletter team uses this prompt to summarise industry articles for their sales staff:
```text
Summarize this. {{ARTICLE}}
```
**Symptoms reported:**
- Summaries vary from two lines to five paragraphs.
- They are written for engineers, full of jargon the sales team skips.
- Sometimes the model summarises only the first half, mixing the article with the instruction.

**Diagnosis checklist:** Who is the audience? What length and format? Is the data separated from the instruction? Is there any context about *why* the summary is needed?
=== task
Fix the prompt so that it addresses every symptom:
1. Name the **audience** (sales team / readers) and **why** they need it.
2. Set a **length** and a **format** (e.g. "3 bullet points, under 60 words").
3. Put `{{ARTICLE}}` inside a tag, **before** the instructions.
4. Ask for **plain language** (no jargon / plain / simple / non-technical).
=== hint
Start with `<article>{{ARTICLE}}</article>`, then "Summarise the article above for our sales team, who use it to ... Write 3 bullet points in plain language, under 60 words."
=== starter
Summarize this. {{ARTICLE}}
=== setup
==> ARTICLE <==
Edge inference is moving from pilot projects to production. A survey of 300 manufacturers found 41% now run machine-learning models directly on factory devices, up from 18% two years ago, mainly to cut latency and cloud costs. The main barriers remain model updates across thousands of devices and a shortage of staff who can maintain them.
=== solution
<article>
{{ARTICLE}}
</article>

Summarise the article above for our sales team. They read these summaries before calls with manufacturing clients,
so they need the key numbers and what they mean for customers, not the technical details.
Write 3 bullet points in plain, non-technical language, under 60 words in total.
=== tests
expr | Names the audience | $has(/sales|audience|readers|team/i, $instructions())
expr | Explains why they need it | $has(/\b(because|so that|since|so|they use|they read|before)\b/i, $instructions())
expr | Sets a length | $format().indexOf("length") !== -1
expr | Sets a format | $format().some(function (f) { return ["bullets", "prose", "numbered list", "table"].indexOf(f) !== -1; })
expr | {{ARTICLE}} is in a tag before the instructions | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*ARTICLE\s*\}\}\s*<\/\1>/.test($text()) && $words($text().slice(0, $pos("{{ARTICLE}}"))) <= 10
expr | Asks for plain language | $has(/plain|jargon|simple|non-technical|everyday/i)
