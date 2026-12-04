---
title: Mastery Challenge
kind: mastery
---
=== theory
📝 **Grade calculator.** Teachers need a quick way to turn exam scores into letter grades and feedback.

Combine `if` / `else if` / `else` with logical operators.
=== task
Given `score = 78` and `submittedOnTime = true`:

1. Create `grade`:
   - 90 and above → `"A"`
   - 80 to 89 → `"B"`
   - 70 to 79 → `"C"`
   - below 70 → `"F"`
2. Create `honorRoll` → true only if `grade` is `"A"` **and** the work was `submittedOnTime`.
3. Print exactly:

```
Grade: C
Honor roll: false
```
=== hint
Check from the top: `if (score >= 90) ... else if (score >= 80) ...`
=== starter
const score = 78;
const submittedOnTime = true;
// Your code here

=== solution
const score = 78;
const submittedOnTime = true;
let grade;
if (score >= 90) {
  grade = "A";
} else if (score >= 80) {
  grade = "B";
} else if (score >= 70) {
  grade = "C";
} else {
  grade = "F";
}
const honorRoll = grade === "A" && submittedOnTime;
console.log(`Grade: ${grade}`);
console.log(`Honor roll: ${honorRoll}`);
=== tests
code | Uses else if | /else\s+if/
code | Uses && | /&&/
expr | grade is C | grade === 'C'
expr | honorRoll is false | honorRoll === false
output | Prints grade and honor roll | Grade: C\nHonor roll: false
