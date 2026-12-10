## Final Challenges
- Router: count tokens (cheap, no generation) and pick a model by size and task type.
- Map-reduce: split on sentences → summarize each chunk → summarize the summaries; sum usage across all calls.
- Validated extraction: schema → `json.loads` → business-rule checks → retry once → report a clear error.
