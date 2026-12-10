---
title: Nested Tags for Several Documents
kind: theory_practice
xp: 10
---
=== theory
When you give Claude **several documents**, wrap each one in its own `<document>` tag and put metadata such as the source in sub-tags. Anthropic's long-context guidance uses this shape:

```text
<documents>
  <document index="1">
    <source>annual_report_2025.pdf</source>
    <document_content>
      {{ANNUAL_REPORT}}
    </document_content>
  </document>
  <document index="2">
    <source>competitor_analysis.xlsx</source>
    <document_content>
      {{COMPETITOR_ANALYSIS}}
    </document_content>
  </document>
</documents>

Compare the revenue trends in the two documents above and name the source for each figure you use.
```
Why nest?
- The model can tell the documents apart and **cite** them by source or index.
- Your instructions can refer to "the documents in `<documents>` tags".
- Tags can carry **attributes** like `index="1"`; the checker treats `<document index="1">` as a `<document>` tag.
=== task
The setup defines two reviews, `REVIEW_A` and `REVIEW_B`. Write a prompt that:
1. Wraps both in a `<documents>` tag containing **two** `<document>` tags.
2. Gives each `<document>` a `<source>` tag (any name, such as `review_a.txt`) and puts the placeholder inside a content tag such as `<document_content>`.
3. After the documents, asks Claude to **compare** the two reviews.
4. Keeps every tag balanced.
=== hint
Copy the shape from the theory, use `{{REVIEW_A}}` and `{{REVIEW_B}}` as the contents, and change the final instruction.
=== starter
Compare these two reviews.

Review A: {{REVIEW_A}}
Review B: {{REVIEW_B}}
=== setup
==> REVIEW_A <==
The Trailmaster 2 tent went up in eight minutes and kept us dry through a night of heavy rain. It is heavier than advertised (2.4 kg), though.
==> REVIEW_B <==
Lightweight and roomy, but the zip on the Trailmaster 2 jammed on day two and water seeped in at the corners during a storm.
=== solution
<documents>
  <document index="1">
    <source>review_a.txt</source>
    <document_content>
{{REVIEW_A}}
    </document_content>
  </document>
  <document index="2">
    <source>review_b.txt</source>
    <document_content>
{{REVIEW_B}}
    </document_content>
  </document>
</documents>

Compare the two reviews in the documents above. List where they agree, where they disagree,
and name the source of each point.
=== tests
expr | Wraps everything in a <documents> tag | $tag("documents") !== null
expr | Contains two <document> tags | $tagAll("document").length >= 2
expr | Each document has a <source> tag | $tagAll("document").every(function (d) { return /<source>[\s\S]*?<\/source>/i.test(d); }) && $tagAll("source").length >= 2
expr | Each review placeholder is inside its own document | $tagAll("document").some(function (d) { return /\{\{\s*REVIEW_A\s*\}\}/.test(d); }) && $tagAll("document").some(function (d) { return /\{\{\s*REVIEW_B\s*\}\}/.test(d); })
expr | Asks for a comparison after the documents | $has(/compar|contrast|differ/i, $instructions()) && $pos(/compar|contrast|differ/i) > $pos("</documents>")
expr | All tags are balanced | $balanced()
