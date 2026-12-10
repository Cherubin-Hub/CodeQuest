---
title: Testing a Prompt Against Cases
kind: theory_practice
xp: 10
---
=== theory
A prompt that works on the one example you tried may fail on the next input. Before relying on a prompt, **test it**:
1. **Define success**: what must a good response contain? What must it never do?
2. **Collect a few test inputs**: typical ones *and* edge cases (empty input, very long input, another language, a request the prompt should refuse or redirect).
3. **Write the expected behaviour** for each case.
4. **Run every case**, compare, change **one thing at a time**, and run them all again.

A simple way to keep this together is to store the test cases next to the template:
```text
# Prompt
Translate the product title in <title> tags into German. Keep brand names unchanged.
<title>{{TITLE}}</title>

# Test cases
- "Nike Air running shoes": expected to keep "Nike Air" unchanged.
- "": expected to say there is nothing to translate.
- "Kids' rain boots, size 30": expected to keep the size number.
```
Paste each case into Claude (or use an evaluation tool, such as the one in the Claude Console) and check the results against the expectations.
=== task
Write a file with two sections:
1. `# Prompt`: a template that **summarises a product review** in one sentence, with a `{{REVIEW}}` placeholder in a tag.
2. `# Test cases`: **at least 3** cases as a bulleted or numbered list, each with the **expected** behaviour (use `expected` or `should`), including **at least one edge case** (mention `empty`, `long`, `language`, `off-topic`, `edge`, `sarcastic` or `spam`).
=== hint
Each test-case line: the input, then "expected: ..." or "should ...". One of them could be an empty review.
=== starter
# Prompt
Summarise this review in one sentence: {{REVIEW}}
=== solution
# Prompt
Summarise the product review in <review> tags in one neutral sentence that mentions the main pro and the main con.

<review>
{{REVIEW}}
</review>

# Test cases
- A typical mixed review ("Great sound, but the battery dies fast"): expected to mention both the sound and the battery.
- An empty review: should say there is no review content to summarise.
- A sarcastic review ("Oh great, it broke on day one. Love it."): expected to read it as negative.
- A very long review of 800 words: should still produce one sentence.
=== tests
expr | Has a Prompt section with {{REVIEW}} in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*REVIEW\s*\}\}\s*<\/\1>/.test($section("prompt"))
expr | Asks for a summary | /summar/i.test($section("prompt"))
expr | Has a Test cases section with at least 3 listed cases | ($section("test cases").match(/^\s*([-*]|\d+[.)])\s+\S/gm) || []).length >= 3
expr | Each case states the expected behaviour | $section("test cases").split("\n").filter(function (l) { return /^\s*([-*]|\d+[.)])\s+\S/.test(l); }).every(function (l) { return /expect|should/i.test(l); })
expr | Includes at least one edge case | /empty|long|language|off-topic|edge|sarcas|spam|blank|emoji/i.test($section("test cases"))
