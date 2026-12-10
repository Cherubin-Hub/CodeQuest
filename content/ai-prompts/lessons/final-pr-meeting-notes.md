---
title: Final Challenge: Meeting Notes Generator
kind: mastery
xp: 25
gems: 5
---
=== theory
The final challenges combine techniques from the whole course. There is no single right answer: the tests check that each technique is present.

**Brief.** Your team wants a reusable prompt that turns raw meeting transcripts into consistent notes for people who missed the meeting. The notes must always have the same headings so they can be pasted into the team wiki, and they must not invent decisions that were never made.
=== task
Write a prompt (with `# System` and `# User` sections) that:
1. **System**: a role (`You are` / `Act as`) and the audience (people who missed the meeting / team members).
2. **User**: `{{TRANSCRIPT}}` in a tag **before** the instructions.
3. Requires these headings in the output: **Summary**, **Decisions**, **Action items** (mention all three).
4. Asks for each action item's **owner** and **deadline**.
5. Says what to write when there are no decisions or a detail is missing (e.g. "None", "not stated").
6. Sets a **length**, and uses no emphatic all-caps words.
=== hint
In the user message: tagged transcript, then "Write notes with the headings Summary, Decisions and Action items...", "For each action item give the owner and deadline; write 'not stated' if missing", "If no decisions were made, write 'None'", "Keep it under 200 words."
=== starter
# User
Make notes from this meeting: {{TRANSCRIPT}}
=== setup
==> TRANSCRIPT <==
Lena: Let's look at the onboarding survey. 62% of new users drop off at the payment step.
Omar: I can test a version without the card form on the first screen.
Lena: Good, can you have it ready for next sprint? Also, Priya, could you pull the numbers by country?
Priya: Sure, I'll do that this week.
Lena: We'll decide on the pricing page change after we see Omar's test.
=== solution
# System
You are a meeting assistant who writes clear, neutral notes for team members who missed the meeting.

# User
<transcript>
{{TRANSCRIPT}}
</transcript>

Write notes on the transcript above using exactly these headings: Summary, Decisions, Action items.
- Summary: two or three sentences on what was discussed.
- Decisions: only decisions that were explicitly made. If there were none, write "None".
- Action items: one bullet per task with the owner and the deadline. Write "not stated" for any missing detail.

Keep the notes under 200 words, because they are pasted into the team wiki.
=== tests
expr | System sets a role and the audience | /you are|act as/i.test($system()) && /missed|team|colleagues|attend|absent|readers|people/i.test($system())
expr | {{TRANSCRIPT}} is in a tag before the instructions | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*TRANSCRIPT\s*\}\}\s*<\/\1>/.test($user()) && $words($user().slice(0, $user().indexOf("{{TRANSCRIPT}}"))) <= 10
expr | Requires Summary, Decisions and Action items headings | /summary/i.test($user()) && /decisions/i.test($user()) && /action items?/i.test($user())
expr | Asks for each action item's owner and deadline | /owner|who/i.test($user()) && /deadline|due|by when|date/i.test($user())
expr | Says what to write when something is missing | /none|not stated|not mentioned|unknown|n\/a|missing|unclear/i.test($user())
expr | Sets a length | $format().indexOf("length") !== -1
expr | No emphatic all-caps words | $shouting().length === 0
