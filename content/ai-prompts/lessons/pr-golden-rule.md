---
title: The Golden Rule of Clear Prompts
kind: theory_practice
xp: 10
---
=== theory
Think of Claude as a brilliant new colleague who has **no context** on your task: they have not seen your project, do not know your readers, and cannot read your mind. Anthropic's guidance offers a simple golden rule:

> Show your prompt to a colleague with minimal context on the task. If they would be confused, the model probably will be too.

Ways to be clear and direct:
- Say **what the result is for** and **who will read it**.
- Be **specific** about what you want: "a 150-word welcome email" beats "an email".
- Spell out what success looks like, including anything you would otherwise only notice as "not what I meant".
- If you want the model to go beyond the basics, ask for it explicitly ("include practical examples", "go further than a generic list").

Vague:
```text
Write an email about the new office.
```
Clear and direct:
```text
Write an email announcing that our team moves to the new office at 12 Dock Street on 3 March.
Readers: the 40 people in our design team. Tell them what to pack, that desks are not assigned,
and where to park. Keep it friendly and under 150 words.
```
=== task
The starter is too vague to act on. Rewrite it as a clear request for a **workshop announcement** that a colleague with no context could act on. Include:
1. At least **40 words**.
2. **Who** it is for (mention the audience, readers, team, staff, students or customers).
3. At least one concrete **date or time** (such as `14 May` or `3pm`).
4. A **length** limit.
=== hint
Picture the colleague asking you "Which workshop? For whom? When? How long should it be?" and answer every question in the prompt.
=== starter
Write something about the workshop.
=== solution
Write a short announcement for our internal newsletter about a free Git workshop.
Audience: the 25 junior developers on our engineering team, most of whom have only used Git through an editor.
Details to include: it runs on 14 May from 2pm to 4pm in meeting room B, laptops are required, and sign-up closes on 10 May.
Keep it upbeat and under 120 words, ending with how to sign up.
=== tests
expr | The prompt is at least 40 words | $words() >= 40
expr | Says who it is for | $has(/audience|readers|team|staff|students|customers|employees|colleagues/i)
expr | Includes a concrete date or time | $has(/\b\d{1,2}\s*(am|pm|:\d\d)|\b\d{1,2}(st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}\b/i)
expr | Sets a length limit | $format().indexOf("length") !== -1
