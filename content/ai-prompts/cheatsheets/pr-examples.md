## Examples and Multishot Prompting
- One good example often beats a paragraph describing a style.
- Use about 3-5 relevant, diverse examples; vary them so the model does not copy an accidental pattern.
- Wrap each in `<example>` and all of them in `<examples>`; say what the examples are for.
- For transformations, use `<input>`/`<output>` pairs and put the real input after the examples block.
- Classifiers: list every label with a definition, include an `Other` label, ask for only the label.
