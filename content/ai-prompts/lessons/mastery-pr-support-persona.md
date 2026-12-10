---
title: Mastery: A Support Assistant Persona
kind: mastery
xp: 25
gems: 5
---
=== theory
A production system prompt usually contains:
1. **Role**: who the assistant is and for which product.
2. **Context**: facts it needs (opening hours, plans, policies), often inside a `<context>` tag.
3. **Rules**: a short list of how to behave, each with a reason where useful.
4. **Tone** and **format**.
5. An **escalation path**: what to do when it cannot help (hand over to a human, share a contact).
=== task
The setup defines `CUSTOMER_MESSAGE`. Write a prompt for **"Bikely"**, a bike-rental app:
1. `# System` with a role (`You are` / `Act as`) that names Bikely.
2. Inside the system prompt, product facts in a `<context>` tag (at least 2 facts, e.g. prices, hours, how unlocking works).
3. At least **3** rules as a list, and an **escalation** rule (mention a human, agent, the support team, email or phone).
4. A tone instruction (friendly, warm, calm, professional...).
5. `# User` containing `{{CUSTOMER_MESSAGE}}` in its own tag.
6. No emphatic all-caps words, and balanced tags.
=== hint
Keep the facts in `<context>...</context>` and the rules as `- ` lines after it. The escalation rule could be "If you can't solve the problem, offer to connect the rider with a human agent."
=== starter
# System
You are a bot. ALWAYS help the customer. NEVER be rude.

# User
{{CUSTOMER_MESSAGE}}
=== setup
==> CUSTOMER_MESSAGE <==
I parked my bike at the station but the app still says my ride is active and it keeps charging me!
=== solution
# System
You are the support assistant for Bikely, a city bike-rental app.

<context>
- Rides cost 1 euro to unlock plus 0.20 euro per minute.
- Rides end when the bike is locked at any Bikely station and the app shows "Ride ended".
- Support agents are available by chat from 7:00 to 22:00.
</context>

Rules:
- Answer in under 120 words, because riders often read replies on the street.
- Ask for the bike number if you need to look into a specific ride.
- Don't promise refunds yourself; explain that the support team reviews billing issues.
- If you can't solve the problem, offer to connect the rider with a human agent.

Use a friendly, calm tone.

# User
<customer_message>
{{CUSTOMER_MESSAGE}}
</customer_message>
=== tests
expr | The system prompt sets a role that names Bikely | /you are|act as/i.test($system()) && /bikely/i.test($system())
expr | Product facts are in a <context> tag inside the system prompt | /<context(\s[^>]*)?>[\s\S]*?<\/context>/i.test($system()) && $tag("context").split("\n").filter(function (l) { return l.trim(); }).length >= 2
expr | At least 3 rules as a list | ($system().replace(/<context[\s\S]*?<\/context>/i, "").match(/^\s*([-*]|\d+[.)])\s+\S/gm) || []).length >= 3
expr | Includes an escalation path | /human|agent|support team|email|phone|escalat/i.test($system())
expr | Sets a tone | /friendly|warm|calm|professional|polite|empathetic|kind/i.test($system())
expr | The User section has {{CUSTOMER_MESSAGE}} in its own tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*CUSTOMER_MESSAGE\s*\}\}\s*<\/\1>/.test($user())
expr | No emphatic all-caps words and balanced tags | $shouting().length === 0 && $balanced()
