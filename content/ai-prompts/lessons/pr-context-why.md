---
title: Explain Why, Not Just What
kind: theory_practice
xp: 10
---
=== theory
Instructions work better when the model knows **the reason behind them**. With the reason, Claude can generalise to cases your rule did not cover.

Rule only:
```text
Never use ellipses.
```
Rule with the reason:
```text
Your response will be read aloud by a text-to-speech engine, so never use ellipses,
because the engine does not know how to pronounce them.
```
The second version also hints at related things to avoid (emoji, tables, URLs that sound awful when read aloud), even though they are not listed.

Useful context includes:
- what the output will be **used for** and **where it will appear**,
- who the **end user** is,
- what **workflow** this task belongs to,
- what a **good result** looks like.

Connect rules to reasons with words such as *because*, *so that*, *since*, or *this will be used for*.
=== task
Write a prompt asking for **directions from the train station to a museum**, which will be read aloud by a voice assistant in a car. Include:
1. At least **two** instructions about how to write the answer (for example about sentences, bullet points, links or landmarks).
2. The **reason** for those instructions, connected with `because`, `so that`, `since` or `so`.
3. A mention that the output is **spoken**, **read aloud**, **voice** or **audio**.
=== hint
"Your answer will be read aloud by a car's voice assistant, so use short sentences and do not use bullet points or links, because the driver cannot look at a screen."
=== starter
Give directions from the train station to the museum. No bullet points. Short sentences.
=== solution
Give walking directions from Central Station to the City Museum.
Your answer will be read aloud by a voice assistant in a car, so write in short, simple sentences
and do not use bullet points, tables or links, because the listener cannot look at a screen while driving.
Mention landmarks rather than street numbers, since landmarks are easier to remember when heard once.
=== tests
expr | Explains that the answer is spoken (read aloud / voice / audio) | $has(/read aloud|spoken|voice|audio|speech|out loud/i)
expr | Connects the instructions to a reason (because / so that / since / so) | $has(/\b(because|so that|since|so)\b/i)
expr | Gives at least two writing instructions (sentences, bullets, links, tables, landmarks...) | $count(/sentences?|bullet|links?|urls?|tables?|lists?|emoji|landmarks?|jargon/i) >= 2
