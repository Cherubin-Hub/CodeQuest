# Storage and State at Boundaries

localStorage stores strings and can throw. Serialize supported data with JSON and validate after parsing. Storage is synchronous and origin-scoped in real browsers; it is not suitable for secrets. Each lab supplies isolated in-memory Storage so exercises do not touch your actual account or drafts.
