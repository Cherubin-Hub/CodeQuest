---
title: Bold, Italic and More
kind: theory_practice
---
=== theory
Some words matter more than others. HTML has small **inline** elements that mark up words inside a sentence:

| Tag | Meaning | Usually looks |
|---|---|---|
| `<strong>` | Important, serious or urgent | **bold** |
| `<em>` | Stressed, said with emphasis | *italic* |
| `<mark>` | Highlighted, relevant right now | yellow background |
| `<small>` | Side notes and fine print | smaller text |
| `<code>` | A piece of computer code | monospace font |

```html
<p>Lift-off is at <strong>exactly</strong> 9:00. Please <em>do</em> arrive early.</p>
<p>Type <code>launch</code> to start. <small>Snacks not included.</small></p>
```

You may also see `<b>` and `<i>`. They only change how text looks and carry no meaning. Prefer `<strong>` and `<em>`, because screen readers and search engines understand them.
=== task
1. Wrap the word `not` in the first paragraph in `<strong>`.
2. Wrap the word `gently` in the second paragraph in `<em>`.
3. Wrap the whole text of the last paragraph, `Recipe from Grandma Ivy's notebook.`, in `<small>` (inside the `p`).

Do not use `<b>` or `<i>`.
=== hint
For example: `Do <strong>not</strong> open the oven door early.`
=== starter
<h2>Blueberry Muffins</h2>
<!-- Add strong, em and small to the paragraphs below -->
<p>Bake at 180°C for 25 minutes. Do not open the oven door early.</p>
<p>Fold in the berries gently so they stay whole.</p>
<p>Recipe from Grandma Ivy's notebook.</p>
=== solution
<h2>Blueberry Muffins</h2>
<p>Bake at 180°C for 25 minutes. Do <strong>not</strong> open the oven door early.</p>
<p>Fold in the berries <em>gently</em> so they stay whole.</p>
<p><small>Recipe from Grandma Ivy's notebook.</small></p>
=== tests
expr | The word not is in a strong element | count("strong") === 1 && text("strong") === "not"
expr | The word gently is in an em element | count("em") === 1 && text("em") === "gently"
expr | The last paragraph's text is in a small element | text("p small") === "Recipe from Grandma Ivy's notebook."
nocode | No b or i tags are used | /<(b|i)>/i
