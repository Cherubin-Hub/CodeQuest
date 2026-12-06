## Collections and Tuples
- Arrays (`[String]`) preserve order: `.append()`, `.remove(at:)`, `.count`, `.contains()`, `.sorted()`, `.joined(separator:)`, and `.enumerated()`.
- Dictionaries (`[String: Int]`) map keys to values; subscript lookups like `scores["Ada"]` return an Optional. Use `[:]` for an empty dictionary.
- Sets (`Set(["swift", "ios"])`) store unique, unordered elements with fast `.contains()` and `.insert()`.
- Tuples group lightweight values: `(code: 200, text: "OK")`, accessed via `.code` or `.0`.
