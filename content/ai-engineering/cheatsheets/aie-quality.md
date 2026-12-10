## Evaluation and Guardrails
- An eval = fixed test cases + automatic checks + pass rate. Run it before and after every prompt or model change.
- Graders: `exact`, `contains`, `regex`, `json_keys`, `max_words`, dispatched on `case["check"]`.
- Input guardrails run first: length limits, injection phrases, PII redaction (`[EMAIL]`, `[PHONE]`).
- Blocked input → refuse politely without calling the API.
- Output guardrails: validate structured decisions against business rules; escalate to a human when in doubt.
- The model proposes; your code decides.
