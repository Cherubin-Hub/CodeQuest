## Retrieval-Augmented Generation
- RAG = chunk documents → retrieve relevant chunks → answer from them.
- Chunk with overlapping word windows: step = size - overlap.
- Keyword retrieval: lowercase words, drop stop words, score by term counts, sort by `-score` (stable ties), drop zero scores, keep top k.
- Prompt: instruction ("use only the context; say you don't know") + `<context>...</context>` + `Question: ...`.
- No chunks found → answer "I don't know." without calling the API.
- Return source ids with the answer so users can check it.
