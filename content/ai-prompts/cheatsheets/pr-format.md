## Output Formats, Templates, and Chains
- Describe the exact format: a JSON skeleton with keys and types, "reply with only the JSON".
- Prefilling the assistant turn is not supported on the newest Claude models: use instructions, output tags, or the API's structured outputs.
- Templates use `{{VARIABLES}}` for everything that changes per request.
- Prompt chaining: one job per prompt; pass outputs along in tags (step 1 output fills step 2's placeholder).
- Test prompts against several cases, including edge cases, with the expected behaviour written down; change one thing at a time.
