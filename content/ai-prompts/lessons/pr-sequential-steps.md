---
title: Numbered Steps for Multi-Part Tasks
kind: theory_practice
xp: 10
---
=== theory
When a task has several parts, or the **order** matters, write the instructions as a **numbered list**. A long paragraph that mixes five requests makes it easy for any reader, human or model, to skip one.

Paragraph (easy to miss a step):
```text
Look at this bug report and figure out what's wrong and also what part of the app it's in and how bad it is
and then suggest a fix and write a reply to the user.
```
Numbered steps:
```text
Read the bug report below, then:
1. Summarise the problem in one sentence.
2. Name the part of the app affected.
3. Rate the severity as low, medium or high, with a one-line reason.
4. Suggest a likely fix.
5. Draft a two-sentence reply to the user who reported it.
```
Numbered steps also make the answer easier to check: you can see at a glance whether step 3 was done.
=== task
The starter crams a whole job into one sentence. Rewrite it so the model **reviews a short story draft** following **at least 4 numbered steps**, in the order you want them done. Keep the steps distinct: one action each.
=== hint
Start with one line saying what the input is ("Review the short story draft I paste below, then:") and put each action on its own line starting with `1.`, `2.`, and so on.
=== starter
Read my short story and tell me if the plot works and fix grammar and say what the characters are like and give it a score and suggest a better title.
=== solution
Review the short story draft I paste below, then:
1. Summarise the plot in two sentences.
2. Point out the biggest weakness in the plot, if any.
3. Describe each main character in one line.
4. List up to five grammar or spelling mistakes with corrections.
5. Suggest three alternative titles.
=== tests
expr | Has at least 4 numbered steps | $numbered() >= 4
expr | Is about reviewing a story | $has(/story|draft/i)
