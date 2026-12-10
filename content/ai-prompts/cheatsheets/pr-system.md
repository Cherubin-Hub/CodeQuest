## System Prompts and Roles
- A specific role (expertise + audience + priorities) beats "You are a helpful assistant".
- System prompt: role, lasting rules, product context, tone. User message: the request and per-request data.
- Keep `{{VARIABLES}}` that change per request out of the system prompt.
- Production personas add facts in `<context>` tags and an escalation path to a human.
