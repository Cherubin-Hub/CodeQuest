---
title: Well-Formed and Referenced Tags
kind: theory_practice
xp: 10
---
=== theory
Tags only help if they are **well-formed**:
- every opening tag has a matching closing tag with the **same name** (`<contract>` ... `</contract>`, not `</contracts>`),
- nested tags close **in reverse order**: `<a><b>...</b></a>`, never `<a><b>...</a></b>`.

Then **refer to the tags by name** in your instructions, so the model knows which content each instruction is about:
```text
Using the contract in <contract> tags, list every deadline mentioned in it.
Follow the formatting rules in <rules> tags.

<contract>...</contract>
<rules>...</rules>
```
The console lists every tag it finds and reports problems such as `</contrat> has no matching <contrat>` or `<b> is not closed before </a>`. A tag that is only mentioned in a sentence (like "put your answer in <answer> tags") is listed separately as a mention and does not count as unbalanced.
=== task
The starter has two tag mistakes. Fix them so that:
1. The prompt uses at least **two** different paired tags and all tags are **balanced**.
2. The instructions (the text outside the tags) **refer to each tag by name**, for example "the article in `<article>` tags".
=== hint
Look at the console's "Tag problem" lines. One closing tag is misspelled and one pair closes in the wrong order. Then edit the first line so it mentions both tag names.
=== starter
Translate the article into French, following the style guide.

<article>
Our new library opens on Saturday with free coffee for the first 100 visitors.
</artcle>

<style_guide>
<tone>Friendly but not slangy.</style_guide>
</tone>
=== solution
Translate the article in <article> tags into French, following the style guide in <style_guide> tags.

<article>
Our new library opens on Saturday with free coffee for the first 100 visitors.
</article>

<style_guide>
<tone>Friendly but not slangy.</tone>
</style_guide>
=== tests
expr | Uses at least two different paired tags | $tags().length >= 2
expr | All tags are balanced | $balanced()
expr | The instructions outside the tags mention every tag by name | $tags().filter(function (t) { return t !== "tone"; }).every(function (t) { return $instructions().toLowerCase().indexOf("<" + t + ">") !== -1 || $instructions().toLowerCase().indexOf(t.replace(/_/g, " ")) !== -1; }) && $instructions().indexOf("<") !== -1
