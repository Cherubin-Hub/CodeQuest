---
title: Format Without Prefilling
kind: theory_practice
xp: 10
---
=== theory
A popular older trick was **prefilling**: starting the assistant's reply yourself (for example with `{`) so the model would continue in JSON. In this journey's layout that looks like an `# Assistant` section at the end.

**Prefilling the assistant turn is not supported on the newest Claude models.** Use these instead:
1. **Clear format instructions** in the system prompt or user message ("Reply with only a JSON object, starting with `{`").
2. **Output tags** you can extract with code ("Put the JSON inside `<json>` tags").
3. The API's **structured outputs** feature when the response must match a JSON schema.

```text
# System
You convert free-text addresses into JSON for our shipping system.
Respond with only a JSON object with the keys "street", "city", "postcode" and "country".

# User
<address>
{{ADDRESS}}
</address>
```
The console prints a note whenever it finds an `# Assistant` section.
=== task
The starter relies on a prefill. Rewrite it so that:
1. There is **no** `# Assistant` section.
2. It has `# System` and `# User` sections, with `{{ADDRESS}}` in a tag in the user message.
3. The format is described in **instructions**: mention **JSON** and at least 3 key names (`street`, `city`, `postcode`, `country`...).
=== hint
Delete the `# Assistant` section and move the format description into the system prompt.
=== starter
# System
You convert free-text addresses for our shipping system.

# User
{{ADDRESS}}

# Assistant
{"street": "
=== setup
ADDRESS = flat 3, 22 harbour road, brighton BN1 2AB, uk
=== solution
# System
You convert free-text addresses into JSON for our shipping system.
Respond with only a JSON object with the keys "street", "city", "postcode" and "country", using correct capitalisation.

# User
<address>
{{ADDRESS}}
</address>
=== tests
expr | No # Assistant (prefill) section | !$hasSection("assistant")
expr | Has System and User sections | $words($system()) >= 3 && $words($user()) >= 1
expr | {{ADDRESS}} is in a tag in the user message | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*ADDRESS\s*\}\}\s*<\/\1>/.test($user())
expr | The format is described with JSON and at least 3 keys | /json/i.test($system() + $user()) && ["street", "city", "postcode", "zip", "country", "flat", "line1", "address_line"].filter(function (k) { return $has(k, $system() + $user()); }).length >= 3
