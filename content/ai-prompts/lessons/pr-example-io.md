---
title: Input and Output Pairs
kind: theory_practice
xp: 10
---
=== theory
For transformation tasks (rewrite, extract, classify), make each example an explicit **input/output pair** with its own tags. Then put the **real input** after the examples, in the same kind of tag, so the pattern is obvious:

```text
Extract the product and the problem from each support ticket.

<examples>
<example>
<input>My Aero blender makes a burning smell after 10 seconds.</input>
<output>Product: Aero blender | Problem: burning smell</output>
</example>
<example>
<input>The kettle (model K2) won't switch off by itself.</input>
<output>Product: K2 kettle | Problem: does not switch off automatically</output>
</example>
</examples>

<input>
{{TICKET}}
</input>
```
The real input sits **outside** the `<examples>` block, so the model does not confuse it with an example.
=== task
The setup defines `TICKET`. Write an extraction prompt (pick the fields, for example product and problem) with:
1. At least **2** examples, each containing an `<input>` tag and an `<output>` tag.
2. The examples inside an `<examples>` tag.
3. `{{TICKET}}` placed **after** the examples block, outside it, inside its own tag.
=== hint
Follow the theory's layout. Make sure `</examples>` comes before the tag that holds `{{TICKET}}`.
=== starter
Extract the product and the problem from this support ticket: {{TICKET}}

Example: "My Aero blender smells burnt" -> Product: Aero blender, Problem: burning smell
=== setup
==> TICKET <==
Hi, the left earbud of my SoundPod Pro stopped charging after a week. The case light blinks red.
=== solution
Extract the product and the problem from the support ticket. Follow the format of the examples.

<examples>
<example>
<input>My Aero blender makes a burning smell after 10 seconds.</input>
<output>Product: Aero blender | Problem: burning smell</output>
</example>
<example>
<input>The kettle (model K2) won't switch off by itself.</input>
<output>Product: K2 kettle | Problem: does not switch off automatically</output>
</example>
</examples>

<ticket>
{{TICKET}}
</ticket>
=== tests
expr | At least 2 examples | $examples() >= 2
expr | Every example has an <input> and an <output> tag | $tagAll("example").length >= 2 && $tagAll("example").every(function (e) { return /<input(\s[^>]*)?>[\s\S]*?<\/input>/i.test(e) && /<output(\s[^>]*)?>[\s\S]*?<\/output>/i.test(e); })
expr | The examples are inside an <examples> tag | $tag("examples") !== null && /<example[\s>]/i.test($tag("examples"))
expr | {{TICKET}} comes after the examples block, inside its own tag | $pos("{{TICKET}}") > $pos("</examples>") && $pos("</examples>") !== -1 && /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*TICKET\s*\}\}\s*<\/\1>/.test($text())
expr | All tags are balanced | $balanced()
