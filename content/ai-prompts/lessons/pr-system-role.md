---
title: Giving Claude a Role
kind: theory_practice
xp: 10
---
=== theory
A **role** in the system prompt tells the model whose perspective, expertise and tone to adopt. Even one sentence makes a difference:
```text
# System
You are a helpful coding assistant.
```
A more specific role works better, because it implies a whole set of behaviours you would otherwise have to spell out:
```text
# System
You are a senior accessibility specialist reviewing web pages for a small charity.
The people asking you are volunteers with basic HTML knowledge, so explain issues in plain language
and suggest the simplest fix first.
```
Good roles combine:
- **who** the model is (expertise, seniority),
- **who it is talking to** (audience),
- **what matters** in this setting (priorities, tone).

With the API, the system prompt goes in the `system` parameter and the request goes in a user message. In this journey, use `# System` and `# User` headings.
=== task
Write a two-part prompt for **reviewing a CV (resume)**:
1. `# System`: a specific role (use `You are` or `Act as`), at least **15 words**, that also says **who** the model is helping (for example graduates, career changers, job seekers).
2. `# User`: the actual request (ask for feedback on a CV).
=== hint
"You are an experienced tech recruiter who helps recent graduates..." then a sentence about priorities or tone.
=== starter
# User
Be a recruiter and look at my CV.
=== solution
# System
You are an experienced tech recruiter who has screened thousands of CVs for junior developer roles.
You help recent graduates and career changers, so you give honest, specific and encouraging feedback,
and you always explain how each change would improve their chances.

# User
Please review my CV for a junior front-end developer role and tell me the three most important things to improve.
=== tests
expr | Has a System section with a role (You are / Act as) | /you are|act as|your role/i.test($system())
expr | The system prompt is at least 15 words | $words($system()) >= 15
expr | The system prompt says who the model is helping | /graduate|career|job seeker|candidate|student|applicant|beginner|people|users|clients|helping|help/i.test($system())
expr | The User section asks for CV / resume feedback | /cv|resume|résumé/i.test($user()) && $words($user()) >= 5
