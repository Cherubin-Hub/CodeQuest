---
title: Final Project: Support Reply Template
kind: project
xp: 100
gems: 25
---
=== theory
Bring the whole course together in one **production-style prompt template** for **Trailhead Gear**, an outdoor-equipment shop. Their support team wants Claude to draft replies to customer emails, which an agent reviews before sending.

The template must combine:
- **System prompt and role**: who the assistant is, for which company, and for whom it writes.
- **Context in tags**: the shop's policies and the customer's order, filled in from variables.
- **Clear rules with reasons**, written calmly.
- **Grounding**: answers only from the policies, with permission to say a question needs a human.
- **Examples**: a couple of short sample replies showing the house style.
- **Reasoning**: the model thinks first, separately from the reply.
- **Output format**: the reply in its own tag, with a length limit and tone.
- **Template variables**: everything that changes per email is a `{{VARIABLE}}`.

The setup supplies `POLICIES`, `ORDER`, `CUSTOMER_NAME` and `CUSTOMER_MESSAGE`. The console shows the filled-in prompt: read it as if you were the model.

When you're done, paste the filled-in prompt into Claude and try it with a few different customer messages, as in the "Testing a Prompt" lesson.
=== task
Build the template in `prompt.md` with `# System` and `# User` sections. Requirements:
1. **Role**: the system prompt says `You are` (or `Act as`), names **Trailhead Gear**, and says the replies are drafts for support **agents** to review.
2. **Policies**: `{{POLICIES}}` inside a tag in the system prompt.
3. **Rules**: at least **3** rules as a list in the system prompt, at least one with a reason (`because` / `so that` / `since` / `so`).
4. **Grounding**: answer only from the policies (`only` / `based on`), and if the policies don't cover something, flag it for a **human** agent instead of guessing.
5. **Examples**: at least **2** `<example>` tags inside an `<examples>` tag.
6. **Reasoning**: ask for thinking in `<thinking>` tags **before** the reply.
7. **Output**: the reply in a named output tag (such as `<reply>`), with a **length** limit and a **tone**.
8. **User message**: `{{ORDER}}`, `{{CUSTOMER_NAME}}` and `{{CUSTOMER_MESSAGE}}` each in a tag, with the customer message **last**.
9. **Hygiene**: every placeholder has a value in setup, tags are balanced, no `# Assistant` section, and no emphatic all-caps words.
=== hint
Build it in layers: role paragraph, `<policies>` block, a "Rules:" list, an `<examples>` block with two short sample replies, then the output instructions (`<thinking>` first, then `<reply>`, under N words, warm tone). In the user message put `<order>`, `<customer_name>` and finally `<customer_message>`.
=== starter
# System
You are a support bot. Answer the customer.

# User
{{CUSTOMER_MESSAGE}}
=== setup
==> POLICIES <==
Returns: unused items can be returned within 60 days for a full refund; used items can be returned within 60 days for store credit.
Warranty: tents and backpacks have a 2-year warranty against manufacturing faults.
Shipping: free on orders over 75 euros; standard delivery takes 3-5 working days.
Price match: we do not offer price matching.
==> ORDER <==
Order #TG-55812, placed 12 days ago: Ridgeline 2-person tent (189 euros), delivered 8 days ago.
==> CUSTOMER_NAME <==
Sam
==> CUSTOMER_MESSAGE <==
Hi, I used my new tent for one weekend and one of the poles snapped while I was setting it up. I didn't do anything unusual. Can I get a replacement before my trip next Friday?
=== solution
# System
You are the customer support assistant for Trailhead Gear, an outdoor-equipment shop.
You write draft replies to customer emails; a support agent reviews every draft before it is sent.

<policies>
{{POLICIES}}
</policies>

Rules:
- Answer only based on the policies above. If they don't cover the question, say so in the draft and flag it for a human agent instead of guessing.
- Don't promise delivery dates or refunds that the policies don't support, because agents have to honour what the email says.
- Address the customer by name and refer to their order number so the reply feels personal.
- Use plain language; customers often read replies on their phone.

<examples>
<example>
Customer: Can I return a backpack I've used once?
Reply: Hi Jo, thanks for getting in touch. Used items can be returned within 60 days for store credit, so you're well within the window for order #TG-41020. Just reply to this email and we'll send you a returns label.
</example>
<example>
Customer: Will you match a lower price I found online?
Reply: Hi Alex, thanks for asking. We don't offer price matching, but orders over 75 euros ship free, so your order still qualifies for free delivery.
</example>
</examples>

First, think through the customer's request in <thinking> tags: which policy applies, what the order details show, and what is not covered.
Then write the draft in <reply> tags, in under 150 words, with a warm and helpful tone.

# User
<order>
{{ORDER}}
</order>

<customer_name>
{{CUSTOMER_NAME}}
</customer_name>

<customer_message>
{{CUSTOMER_MESSAGE}}
</customer_message>
=== tests
expr | 1. Role: names Trailhead Gear and says replies are drafts for agents | /you are|act as/i.test($system()) && /trailhead gear/i.test($system()) && /agent/i.test($system()) && /draft|review/i.test($system())
expr | 2. Policies: {{POLICIES}} in a tag in the system prompt | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*POLICIES\s*\}\}\s*<\/\1>/.test($system())
expr | 3. Rules: at least 3 listed rules in the system prompt, one with a reason | ($system().replace(/<examples[\s\S]*?<\/examples>/i, "").match(/^\s*([-*]|\d+[.)])\s+\S/gm) || []).length >= 3 && /\b(because|so that|since|so)\b/i.test($system())
expr | 4. Grounding: only from the policies, otherwise flag for a human | $has(/\bonly\b|solely|based on/i, $instructions()) && $has(/human|agent|escalat|flag/i, $instructions()) && $has(/(don't|do not|doesn't|does not) (cover|say|mention|contain)|not covered|isn't covered|guess|unsure|not sure/i, $instructions())
expr | 5. Examples: at least 2 <example> tags inside <examples> | $examples() >= 2 && $tag("examples") !== null && ($tag("examples").match(/<example(\s[^>]*)?>/gi) || []).length >= 2
expr | 6. Reasoning: <thinking> before the reply | $has("<thinking>") && $mentions().some(function (m) { return m !== "thinking" && $tags().indexOf(m) === -1; }) && $pos("<thinking>") < $pos(new RegExp("<(" + $mentions().filter(function (m) { return m !== "thinking" && $tags().indexOf(m) === -1; }).join("|") + ")>"))
expr | 7. Output: the reply has a length limit and a tone | $format().indexOf("length") !== -1 && $has(/warm|friendly|helpful|empathetic|calm|professional|polite|kind/i, $instructions())
expr | 8. User message: ORDER, CUSTOMER_NAME and CUSTOMER_MESSAGE in tags, message last | ["ORDER", "CUSTOMER_NAME", "CUSTOMER_MESSAGE"].every(function (v) { return new RegExp("<([A-Za-z][\\w-]*)(\\s[^>]*)?>\\s*\\{\\{\\s*" + v + "\\s*\\}\\}\\s*<\\/\\1>").test($user()); }) && /\{\{\s*CUSTOMER_MESSAGE\s*\}\}\s*<\/[A-Za-z][\w-]*>\s*$/.test($user())
expr | 9. Hygiene: placeholders filled, tags balanced, no Assistant section, no shouting | $placeholders().length >= 4 && $unfilled().length === 0 && $balanced() && !$hasSection("assistant") && $shouting().length === 0
