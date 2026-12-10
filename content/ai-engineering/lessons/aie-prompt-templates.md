---
title: Prompt Templates
kind: theory_practice
xp: 10
---
=== theory
Real apps don't hand-write each prompt. They keep a **template** with placeholders and fill it with data at runtime:

```python
REVIEW = "Review this {language} code and list at most {max_issues} issues.\n{code_block}"
prompt = REVIEW.format(language="Python", max_issues=3, code_block=wrap("code", source))
```

Good template habits:

- **Wrap data in XML-style tags** like `<code>...</code>` or `<document>...</document>`. Claude is trained to treat tagged sections as distinct pieces of input, and it keeps data separate from your instructions.
- **Fail loudly on missing values.** A forgotten placeholder should be a clear error, not a prompt that says `{language}` to the model.
- **Only the template is parsed.** `str.format` replaces placeholders in the template string; braces inside the *values* (like `{}` in code) are inserted as-is and never re-formatted.

`str.format` raises `KeyError('language')` when a value is missing; catch it and raise something friendlier.
=== task
1. Write `wrap(tag, text)` that returns `"<TAG>\nTEXT\n</TAG>"`.
2. Write `fill(template, values)` that returns `template.format(**values)`, but raises `ValueError("Missing value: NAME")` when a placeholder has no value (`NAME` is the missing key).
3. Write `review(code, language)` that fills `TEMPLATE` (`max_issues` is `3`, `code_block` is the code wrapped in `<code>` tags), sends it to `"claude-opus-5-5"` (`max_tokens=1024`, `system=SYSTEM`) and returns the reply text.
4. Print `review(SOURCE, "Python")`.

Expected output:

```
This is the offline simulator's reply to: "Review this Python code and list at most 3 issues. <code>..."
```
=== hint
`except KeyError as e: raise ValueError(f"Missing value: {e.args[0]}")`. In `review`, call `fill(TEMPLATE, {"language": language, "max_issues": 3, "code_block": wrap("code", code)})`.
=== starter
import anthropic

client = anthropic.Anthropic()

SYSTEM = "You are a careful senior code reviewer."
TEMPLATE = "Review this {language} code and list at most {max_issues} issues.\n{code_block}"
SOURCE = "def total(xs):\n    return sum({x for x in xs})"


def wrap(tag, text):
    pass


def fill(template, values):
    pass


def review(code, language):
    pass


print(review(SOURCE, "Python"))
=== solution
import anthropic

client = anthropic.Anthropic()

SYSTEM = "You are a careful senior code reviewer."
TEMPLATE = "Review this {language} code and list at most {max_issues} issues.\n{code_block}"
SOURCE = "def total(xs):\n    return sum({x for x in xs})"


def wrap(tag, text):
    return f"<{tag}>\n{text}\n</{tag}>"


def fill(template, values):
    try:
        return template.format(**values)
    except KeyError as e:
        raise ValueError(f"Missing value: {e.args[0]}")


def review(code, language):
    prompt = fill(TEMPLATE, {"language": language, "max_issues": 3, "code_block": wrap("code", code)})
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        system=SYSTEM,
        messages=[{"role": "user", "content": prompt}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(review(SOURCE, "Python"))
=== setup
import anthropic


def _raises(fn, *args):
    try:
        fn(*args)
    except ValueError as e:
        return str(e)
    return None
=== tests
output | Sends the filled prompt | This is the offline simulator's reply to: "Review this Python code and list at most 3 issues. <code>..."
expr | wrap puts the text between tags | wrap("doc", "hello") == "<doc>\nhello\n</doc>"
expr | fill replaces placeholders | fill("Hi {name}, you are {age}", {"name": "Al", "age": 30}) == "Hi Al, you are 30"
expr | Missing values raise a clear ValueError | _raises(fill, "Hi {name}", {}) == "Missing value: name"
expr | The exact prompt and system prompt are sent | anthropic.offline.requests[0]["messages"][0]["content"] == "Review this Python code and list at most 3 issues.\n<code>\n" + SOURCE + "\n</code>" and anthropic.offline.requests[0]["system"] == SYSTEM
