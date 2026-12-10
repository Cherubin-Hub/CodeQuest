## Structured Outputs and Prompt Templates
- `output_config={"format": {"type": "json_schema", "schema": schema}}` → the text block is JSON matching the schema; `json.loads` it.
- Objects need `"additionalProperties": False`; list fields in `"required"`; use `"enum"` for fixed choices.
- `output_config={"effort": "low" | "medium" | "high" | "xhigh" | "max"}` trades depth for speed and cost.
- Templates: `TEMPLATE.format(**values)`; turn `KeyError` into a clear `ValueError`.
- Wrap data in XML-style tags (`<ticket>...</ticket>`) to keep it separate from instructions.
- Classification: cheap model + enum schema = reliable labels.
