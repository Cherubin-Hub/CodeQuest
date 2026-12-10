## Structuring with XML Tags
- Wrap each kind of content in its own descriptively named tag: `<email>`, `<contract>`, `<rules>`.
- Keep tags balanced and nested in reverse order: `<a><b>...</b></a>`.
- Refer to tags by name in instructions: "the contract in `<contract>` tags".
- Several documents: `<documents>` > `<document index="1">` > `<source>` + `<document_content>`.
- Ask for tagged output (`<answer>`) to extract results with code.
