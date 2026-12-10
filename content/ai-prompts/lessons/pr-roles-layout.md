---
title: System and User Messages
kind: theory_practice
xp: 10
---
=== theory
When you call Claude through the API, a conversation has two kinds of input:
- a **system prompt**: standing instructions that set the model's role, rules and context for the whole conversation;
- **user** messages: the actual requests (and **assistant** messages: the model's replies).

In chat apps you usually only type the user message. In this journey you can write both in one `prompt.md` using markdown headings:
```text
# System
You are a patient maths tutor for 12-year-olds.

# User
Why do we need fractions?
```
The checker reports the roles it finds (`Roles: System (8 words), User (5 words)`). Tests can read each part with `$system()` and `$user()`.

A good rule of thumb: put the **role and lasting rules** in the system prompt, and the **specific task** in the user message. You will practise this more in the System Prompts chapter.
=== task
Turn the starter into a two-part prompt:
1. A `# System` section that gives Claude a role: a **friendly cooking assistant** (use the word `cook` or `cooking`, or `chef`).
2. A `# User` section that asks for a **dinner idea** using ingredients the user lists (mention at least one ingredient).
Both sections must have at least 5 words.
=== hint
Start the file with a line `# System`, write the role underneath, then a line `# User` with the question underneath.
=== starter
You are a cooking assistant. What can I make for dinner with eggs and spinach?
=== solution
# System
You are a friendly cooking assistant who suggests simple home recipes that take under 30 minutes.

# User
What can I make for dinner tonight with eggs, spinach and some feta cheese?
=== tests
expr | Has a System section with at least 5 words | $words($system()) >= 5
expr | Has a User section with at least 5 words | $words($user()) >= 5
expr | The system prompt sets a cooking role | $has(/cook|chef/i, $system())
expr | The user message asks about dinner | $has(/dinner/i, $user())
