---
title: Ask Claude to Think Step by Step
kind: theory_practice
xp: 10
---
=== theory
For tasks that involve several reasoning steps (maths, logic, planning, weighing options), the answer is usually better when the model **works through the problem before answering**. This is called **chain-of-thought** prompting.

The simplest version is one sentence:
```text
A jacket costs 80 euros. It is reduced by 25%, and members get a further 10% off the reduced price.
What does a member pay? Think step by step, then give the final price on its own line.
```
Things to know:
- The reasoning helps because it is **written out**: reasoning the model is told to skip does not happen.
- It makes answers **longer and slower**, so use it where accuracy matters, not for simple lookups.
- Recent Claude models also offer built-in **extended thinking** (on the newest models, **adaptive thinking**, where the model decides how much to think). It is switched on through the API rather than through prompt wording. When it is off, asking for step-by-step reasoning in the prompt is a good substitute.
- Ask for the **final answer clearly marked**, so it is easy to find after the reasoning.
=== task
Write a prompt for this problem: *A train leaves at 9:40 and the journey takes 2 hours 35 minutes, including a 15-minute stop. When does it arrive, and how long is it moving?* Your prompt must:
1. Include the problem (mention the **train**).
2. Ask the model to **think step by step** (or work through / reason through it) **before** answering.
3. Ask for the **final answer** to be clearly marked (for example "final answer" on its own line).
=== hint
Add a sentence like "Think through it step by step before answering, then write the final answer on a separate line starting with 'Final answer:'".
=== starter
A train leaves at 9:40 and the journey takes 2 hours 35 minutes, including a 15-minute stop. When does it arrive, and how long is it moving?
=== solution
A train leaves at 9:40 and the journey takes 2 hours 35 minutes, including a 15-minute stop.
When does it arrive, and how long is the train actually moving?

Think through the problem step by step before answering.
Then write the final answer on a separate line starting with "Final answer:".
=== tests
expr | Includes the problem | $has(/train/i) && $has(/9:40/)
expr | Asks for step-by-step reasoning | $has(/step[- ]by[- ]step|think (it |this |the problem )?through|reason (it |this )?through|work (it |this )?(out|through)|show your (work|reasoning)/i)
expr | Asks for a clearly marked final answer | $has(/final answer|answer:|on (its own|a separate) line|<answer>/i)
