---
title: Reading a Weak Prompt: The Overreacting Bot
kind: theory_practice
xp: 10
---
=== theory
**The situation.** An online bookshop's chat assistant runs on this system prompt:
```text
# System
YOU ARE A BOOKSHOP BOT. YOU MUST ONLY TALK ABOUT ORDERS!!!
NEVER EVER ANSWER ANYTHING ELSE. NEVER RECOMMEND BOOKS.
ALWAYS BE SHORT.
```
**Symptoms reported:**
- Customers asking "Do you have the new Murakami in stock?" get "I can only talk about orders."
- Replies are so short they skip the tracking link.
- Nobody knows *why* recommendations were banned. (The real reason: the bot used to recommend books that were out of stock.)

**Diagnosis.** The capitals push the model to apply the rules as broadly as possible, the scope is too narrow for what the shop actually wants, the rules have no reasons, and "short" is not measurable. There is also no instruction for what to do with out-of-scope questions.
=== task
Rewrite the system prompt (keep a `# System` and a `# User` section with `{{MESSAGE}}` in a tag):
1. **No** emphatic all-caps words.
2. A role sentence (`You are` / `Act as`) for the bookshop.
3. A scope that includes **orders and stock/availability** questions.
4. A recommendation rule **with its reason** (because / so / since), e.g. only recommend books that are in stock.
5. A measurable **length** and what to do with **out-of-scope** questions (redirect, suggest contacting staff/support/email...).
=== hint
"You are the assistant for Pageturn Books. Help customers with orders and with whether books are in stock. Only recommend books marked in stock, because ... Keep replies under 80 words and include the tracking link when relevant. For other questions, ..."
=== starter
# System
YOU ARE A BOOKSHOP BOT. YOU MUST ONLY TALK ABOUT ORDERS!!!
NEVER EVER ANSWER ANYTHING ELSE. NEVER RECOMMEND BOOKS.
ALWAYS BE SHORT.

# User
{{MESSAGE}}
=== setup
==> MESSAGE <==
Hi! Do you have the new Murakami novel in stock, and when would it arrive if I order today?
=== solution
# System
You are the customer assistant for Pageturn Books, an online bookshop.
Help customers with their orders and with questions about whether books are in stock and when they would arrive.
Only recommend books that the stock list shows as available, because recommending out-of-stock books frustrated customers in the past.
Keep replies under 80 words, and include the tracking link whenever you discuss an existing order.
If a question is outside orders and stock, say politely that you can't help with that here and suggest emailing our staff at help@pageturn.example.

# User
<message>
{{MESSAGE}}
</message>
=== tests
expr | No emphatic all-caps words | $shouting().length === 0
expr | Sets a role for the bookshop | /you are|act as/i.test($system()) && /book/i.test($system())
expr | The scope includes orders and stock | /order/i.test($system()) && /stock|availab/i.test($system())
expr | The recommendation rule has a reason | /recommend/i.test($system()) && /\b(because|so that|since|so)\b/i.test($system())
expr | Sets a measurable length | /\d+\s*(words|sentences)|under \d+|(one|two|three) sentences/i.test($system())
expr | Says what to do with out-of-scope questions | /outside|out of scope|other questions|can't help|cannot help|not able to help|redirect/i.test($system()) && /email|contact|staff|support|team|human/i.test($system())
expr | The user message has {{MESSAGE}} in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*MESSAGE\s*\}\}\s*<\/\1>/.test($user())
