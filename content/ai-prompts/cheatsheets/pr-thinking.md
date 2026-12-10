## Letting Claude Think
- For multi-step problems, ask the model to think step by step before answering; reasoning only helps if it is written out.
- Guided reasoning: list the steps an expert would follow when the method matters.
- Separate reasoning and result: `<thinking>` tags, then the final answer in `<answer>` tags.
- Reasoning costs tokens and time; skip it for simple lookups.
- Recent Claude models offer built-in extended/adaptive thinking, enabled through the API.
