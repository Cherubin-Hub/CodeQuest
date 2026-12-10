---
title: Your First Prompt
kind: theory_practice
xp: 10
---
=== theory
A **prompt** is the text you send to a large language model (LLM) such as Claude. The model reads all of it and writes a response, so the quality of the answer depends heavily on how clearly you ask.

**How this journey works (please read):** the editor holds a file called `prompt.md`. When you press Run, CodeQuest does **not** send your prompt to Claude or any other model, and nothing pretends to be a model. Instead, a small checker in your browser reads the *structure* of your prompt and prints an analysis in the console:
- word count and an estimated token count (roughly 4 characters per token),
- sections and roles, XML tags (and whether they are balanced), `{{PLACEHOLDERS}}`,
- examples, and output-format or length instructions it can detect.

The tests then check that you used the technique the lesson teaches. They never require exact wording: write the prompt in your own words. When you want to see a real answer, paste your prompt into Claude (claude.ai or the API) and compare.

A weak first prompt is short and vague:
```text
Tell me about dogs.
```
A better one states the task and what you want back:
```text
Explain how to choose a dog breed for a small apartment.
Cover energy level, size, and noise, and finish with three breeds worth considering.
```
=== task
Replace the starter with a prompt that asks for **tips for a first job interview**. Your prompt should:
1. Be at least **20 words** long.
2. Mention **interview** (it is the topic).
3. Say what you want back, for example a number of tips (any number written as digits, such as `5`).
=== hint
Something like: "Give me 5 practical tips for my first job interview as a junior developer..." then add a sentence about what each tip should include.
=== starter
Tell me about interviews.
=== solution
I have my first job interview next week for a junior web developer role.
Give me 5 practical tips for preparing for the interview.
For each tip, add one sentence explaining why it helps.
=== tests
expr | The prompt has at least 20 words | $words() >= 20
expr | The prompt is about an interview | $has(/interview/i)
expr | The prompt says how many items you want (a number in digits) | $has(/\b\d+\b/)
