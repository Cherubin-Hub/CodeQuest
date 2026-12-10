---
title: Final Challenge: Code Review Assistant
kind: mastery
xp: 25
gems: 5
---
=== theory
**Brief.** A small team wants Claude to do a first-pass review of pull requests before a human looks at them. Reviews must be consistent: every issue gets a severity, the exact line it refers to, and a suggested fix. The team also wants to see the model's reasoning when they disagree with a finding, without that reasoning cluttering the review itself.
=== task
Write a prompt (with `# System` and `# User` sections) that:
1. **System**: a reviewer role (`You are` / `Act as`) with the review's purpose.
2. **User**: `{{DIFF}}` in a tag.
3. **At least 3 numbered** review steps (e.g. correctness, security, readability).
4. Asks for reasoning in `<thinking>` tags and the review in another output tag (e.g. `<review>`).
5. For each issue: a **severity** (e.g. high / medium / low), the **line** (quote it), and a **fix**.
6. Says what to output when there are **no issues** (e.g. "No issues found").
=== hint
After the tagged diff: "Work through these steps in `<thinking>` tags: 1. ... 2. ... 3. ... Then write the review in `<review>` tags. For each issue give the severity, quote the line, and suggest a fix. If you find no issues, write 'No issues found'."
=== starter
# User
Review this code: {{DIFF}}
=== setup
==> DIFF <==
+ def get_user(conn, user_id):
+     query = "SELECT * FROM users WHERE id = " + user_id
+     return conn.execute(query).fetchone()
=== solution
# System
You are a senior Python developer doing a first-pass code review, so that human reviewers can focus on design questions.

# User
<diff>
{{DIFF}}
</diff>

Review the diff above. Work through these steps in <thinking> tags:
1. Check correctness: does the code do what its name says, including edge cases?
2. Check security: injection, secrets, unsafe input handling.
3. Check readability and naming.

Then write the review in <review> tags. For each issue give the severity (high, medium or low), quote the exact line, and suggest a fix.
If you find no issues, write "No issues found" inside the review tags.
=== tests
expr | System sets a reviewer role | /you are|act as/i.test($system()) && /review/i.test($system())
expr | {{DIFF}} is in a tag in the user message | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*DIFF\s*\}\}\s*<\/\1>/.test($user())
expr | At least 3 numbered review steps | $numbered() >= 3
expr | Reasoning in <thinking> tags and the review in another output tag | $has("<thinking>") && $mentions().filter(function (m) { return m !== "thinking" && $tags().indexOf(m) === -1; }).length >= 1
expr | Each issue gets a severity, the line and a fix | /severity|high|critical/i.test($user()) && /line/i.test($user()) && /fix|suggest|correct/i.test($user())
expr | Says what to output when there are no issues | /no issues|nothing to report|no problems|none found/i.test($user())
