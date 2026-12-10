---
title: Prompt Chaining
kind: theory_practice
xp: 10
---
=== theory
A single prompt that asks for research, analysis, writing and formatting all at once often drops a step. **Prompt chaining** splits the job into several prompts, where the **output of one becomes the input of the next**:

```text
# Step 1
<article>
{{ARTICLE}}
</article>
List the five most important facts in the article above as bullet points inside <facts> tags.

# Step 2
<facts>
{{FACTS}}
</facts>
Using only the facts above, write a 3-sentence summary for our newsletter readers.
```
Your code runs step 1, pulls the text out of the `<facts>` tags, and puts it into `{{FACTS}}` for step 2.

Why chain?
- Each prompt does **one job**, so it gets the model's full attention.
- You can **inspect and fix** each step separately.
- Output tags make it easy to pass results along.

In this lesson the second placeholder has no value in the setup, because your code would fill it from step 1's output. The console will report it as "no value in setup", and that is expected here.
=== task
The starter tries to do everything in one prompt. Split it into a chain with `# Step 1` and `# Step 2` sections:
1. **Step 1** works on `{{TRANSCRIPT}}` (in a tag) and asks for the **action items** in an output tag (e.g. `<action_items>` tags).
2. **Step 2** uses a placeholder for step 1's output (any name other than `TRANSCRIPT`, such as `{{ACTION_ITEMS}}`) in a tag, and writes a **follow-up email**.
3. Step 2 does **not** use `{{TRANSCRIPT}}`.
=== hint
Step 1: "List every action item... inside `<action_items>` tags." Step 2: `<action_items>{{ACTION_ITEMS}}</action_items>` then "Write a follow-up email..."
=== starter
Read this call transcript, find the action items, and write a follow-up email to the client listing them.

{{TRANSCRIPT}}
=== setup
==> TRANSCRIPT <==
Client: We need the logo in SVG by Friday. Also, can you check the colours on mobile?
Designer: Sure, I'll send the SVG on Thursday and test on iOS and Android.
Client: Great. I'll send the final copy text by Wednesday.
=== solution
# Step 1
<transcript>
{{TRANSCRIPT}}
</transcript>

List every action item from the call transcript above as a bullet point with the owner and the deadline.
Put the list inside <action_items> tags.

# Step 2
<action_items>
{{ACTION_ITEMS}}
</action_items>

Using only the action items above, write a short, friendly follow-up email to the client that confirms who does what and by when.
=== tests
expr | Has Step 1 and Step 2 sections | $hasSection("step 1") && $hasSection("step 2")
expr | Step 1 has {{TRANSCRIPT}} in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*TRANSCRIPT\s*\}\}\s*<\/\1>/.test($section("step 1"))
expr | Step 1 asks for the action items in an output tag | /action/i.test($section("step 1")) && /<[A-Za-z][\w-]*>\s*tags?/i.test($section("step 1"))
expr | Step 2 has a placeholder for step 1's output, in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*(?!TRANSCRIPT\b)[A-Za-z_]\w*\s*\}\}\s*<\/\1>/.test($section("step 2"))
expr | Step 2 writes a follow-up email | /email/i.test($section("step 2"))
expr | Step 2 does not use {{TRANSCRIPT}} | !/\{\{\s*TRANSCRIPT\s*\}\}/.test($section("step 2"))
