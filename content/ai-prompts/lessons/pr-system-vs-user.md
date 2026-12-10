---
title: What Goes in the System Prompt
kind: theory_practice
xp: 10
---
=== theory
In an app, the **system prompt** is written once by the developer and reused for every conversation, while the **user message** changes every time. So:

| System prompt | User message |
|---|---|
| Role and audience | The specific request |
| Lasting rules and tone | Data for this request (a document, a question) |
| Background about the product | Anything that changes per call |

```text
# System
You are the assistant inside "PlantPal", a plant-care app.
- Answer questions about houseplants only.
- Keep answers under 80 words.
- If a plant looks diseased, suggest a photo check with a local garden centre.

# User
<question>
{{QUESTION}}
</question>
```
Keeping per-request data out of the system prompt means you can reuse the same system prompt for every user.
=== task
The setup defines `REQUEST`. Build a prompt for a **recipe-scaling assistant**:
1. `# System`: a role plus **at least 2 rules** written as a bulleted or numbered list.
2. `# User`: contains `{{REQUEST}}` (inside a tag if you like).
3. `{{REQUEST}}` must **not** appear in the system prompt.
=== hint
Move the line with `{{REQUEST}}` under a `# User` heading, and turn the rules into lines starting with `- `.
=== starter
# System
You are a recipe-scaling assistant. Here is the request: {{REQUEST}}
Convert units to metric and round sensibly.
=== setup
REQUEST = Scale my pancake recipe (2 cups flour, 2 eggs, 1.5 cups milk) from 4 servings to 10.
=== solution
# System
You are a recipe-scaling assistant for home cooks.
- Convert all quantities to metric units (grams and millilitres).
- Round to amounts that are easy to measure in a home kitchen.
- Show the scaled ingredient list first, then any tips in one short sentence.

# User
<request>
{{REQUEST}}
</request>
=== tests
expr | The system prompt sets a role | /you are|act as|your role/i.test($system())
expr | The system prompt has at least 2 rules as a list | ($system().match(/^\s*([-*]|\d+[.)])\s+\S/gm) || []).length >= 2
expr | The User section contains {{REQUEST}} | /\{\{\s*REQUEST\s*\}\}/.test($user())
expr | {{REQUEST}} is not in the system prompt | !/\{\{\s*REQUEST\s*\}\}/.test($system())
