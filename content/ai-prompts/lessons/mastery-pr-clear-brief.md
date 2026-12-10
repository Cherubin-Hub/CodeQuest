---
title: Mastery: A Clear Brief
kind: mastery
xp: 25
gems: 5
---
=== theory
Time to combine the chapter: a prompt a colleague could act on without asking you anything.

Checklist:
- **Task and purpose**: what to produce and what it is for.
- **Audience**: who reads it.
- **Context and reasons**: the background, and why the rules exist.
- **Steps**: numbered when there are several parts.
- **Format and length**.
- **Calm wording**: no shouting.
=== task
Write a prompt asking Claude to draft a **one-page onboarding guide for a new volunteer at a food bank**. It must:
1. Be at least **60 words**.
2. Name the **audience** (volunteers, readers...).
3. Explain **why** with `because`, `so that`, `since` or `so`.
4. Contain **at least 3 numbered steps** for what the guide must cover.
5. Set a **length** and a **format** (bullets, paragraphs, headings, table...).
6. Use **no emphatic all-caps words**.
=== hint
Open with the purpose, then "The guide should:" followed by numbered lines, then finish with length and format.
=== starter
WRITE A GUIDE FOR NEW VOLUNTEERS. IT MUST BE GOOD AND YOU MUST NEVER MAKE IT TOO LONG.
=== solution
Draft a one-page onboarding guide for new volunteers at the Riverside Food Bank.
Readers are first-time volunteers, often students or retirees, who will read it on their phone the night before their first shift, so keep the language simple and welcoming.
The guide should:
1. Explain what to wear and bring (closed shoes, a water bottle, no jewellery).
2. Describe a typical three-hour shift from check-in to clean-up.
3. Cover food safety basics, because volunteers handle donated food.
4. Say who to ask for help and how to cancel a shift.

Format: short headings with bullet points under each. Length: under 350 words.
=== tests
expr | At least 60 words | $words() >= 60
expr | Names the audience | $has(/audience|readers|volunteers/i)
expr | Explains why (because / so that / since / so) | $has(/\b(because|so that|since|so)\b/i)
expr | At least 3 numbered steps | $numbered() >= 3
expr | Sets a length | $format().indexOf("length") !== -1
expr | Sets a format (bullets, paragraphs, headings, table...) | $format().some(function (f) { return ["bullets", "prose", "numbered list", "table", "markdown"].indexOf(f) !== -1; }) || $has(/headings?/i)
expr | No emphatic all-caps words | $shouting().length === 0
