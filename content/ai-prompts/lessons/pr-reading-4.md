---
title: Reading a Weak Prompt: The Unparseable Output
kind: theory_practice
xp: 10
---
=== theory
**The situation.** A developer moved this prompt to the newest Claude model, and the parser that reads its output keeps crashing:
```text
# User
Get the event details from this email and give me JSON. Example: name, date, place.
{{EMAIL}}

# Assistant
{
```
**Symptoms reported:**
- The request fails or is rejected, because the newest models do not support prefilling the assistant turn.
- On older runs, keys changed between replies (`place`, `location`, `venue`), and dates came in different formats.
- Sometimes a friendly sentence came before the JSON ("Sure! Here are the details:").

**Diagnosis.** The format relies on a prefill, the keys are only hinted at, the date format is unspecified, nothing says "only JSON", and the email is not separated from the instructions.
=== task
Fix the prompt:
1. Remove the `# Assistant` section (keep `# User`; adding `# System` is fine).
2. Put `{{EMAIL}}` in a tag.
3. Ask for **only** JSON (no other text).
4. Name at least **3 exact keys** in a skeleton (`"key":` entries).
5. Specify the **date format** (e.g. `YYYY-MM-DD` or ISO 8601).
=== hint
Give the skeleton `{"name": ..., "date": "YYYY-MM-DD", "venue": ...}` and say "Reply with only the JSON object, no other text."
=== starter
# User
Get the event details from this email and give me JSON. Example: name, date, place.
{{EMAIL}}

# Assistant
{
=== setup
==> EMAIL <==
Hi all, our spring meetup "Rust for Beginners" is on Thursday 17 April at 6:30pm at the Old Library, Room 2. Pizza provided!
=== solution
# System
You extract event details from emails for a calendar app.

# User
<email>
{{EMAIL}}
</email>

Extract the event from the email above. Reply with only a JSON object, no other text, using exactly these keys:
{
  "name": event name,
  "date": date in YYYY-MM-DD format (assume the year is 2026),
  "time": 24-hour time as HH:MM,
  "venue": place name, including the room if given
}
=== tests
expr | No # Assistant (prefill) section | !$hasSection("assistant")
expr | {{EMAIL}} is in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*EMAIL\s*\}\}\s*<\/\1>/.test($text())
expr | Asks for only JSON | $format().indexOf("json") !== -1 && $has(/only (a |the |valid )?(json|object)|no other text|nothing else|no (extra|additional) text/i)
expr | Names at least 3 exact keys | $count(/"[A-Za-z_]\w*"\s*:/) >= 3
expr | Specifies the date format | $has(/yyyy-mm-dd|iso ?8601|dd\/mm\/yyyy|mm\/dd\/yyyy|yyyy\/mm\/dd/i)
