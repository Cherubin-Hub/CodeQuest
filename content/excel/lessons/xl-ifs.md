---
title: Nested IF and IFS
kind: theory_practice
xp: 10
---
=== theory
For more than two outcomes you can put an `IF` inside another `IF`:

```text
=IF(B2>=90,"A",IF(B2>=80,"B",IF(B2>=70,"C","F")))
```

Excel checks the tests from left to right and stops at the first TRUE one, so **order matters**: test the highest threshold first. If you tested `B2>=70` first, a 95 would get a C.

Excel 2019 and Microsoft 365 add `IFS`, which lists test/result pairs without the nesting:

```text
=IFS(B2>=90,"A", B2>=80,"B", B2>=70,"C", TRUE,"F")
```

If no test is TRUE, `IFS` returns `#N/A`, so finish with `TRUE` as a catch-all "otherwise".
=== task
The sheet lists six students with a `Score` in column B (rows 2 to 7). Grades: 90 or more is A, 80 or more is B, 70 or more is C, anything lower is F.
1. Header `Grade (IF)` in `C1`; fill `C2:C7` with nested `IF` functions.
2. Header `Grade (IFS)` in `D1`; fill `D2:D7` with one `IFS` that gives the same grades.
=== hint
Test from the top down. In `IFS`, the last pair is `TRUE,"F"`.
=== setup
A1: Student | Score
A2: Ana | 93
A3: Ben | 80
A4: Cara | 79.5
A5: Dev | 70
A6: Eli | 42
A7: Fay | 100
=== starter
C1: Grade (IF)
D1: Grade (IFS)
# This order is wrong: a 93 gets a C
C2:C7: =IF(B2>=70,"C",IF(B2>=80,"B",IF(B2>=90,"A","F")))
=== solution
C1: Grade (IF)
C2:C7: =IF(B2>=90,"A",IF(B2>=80,"B",IF(B2>=70,"C","F")))
D1: Grade (IFS)
D2:D7: =IFS(B2>=90,"A",B2>=80,"B",B2>=70,"C",TRUE,"F")
=== tests
expr | Nested IF grades are A, B, C, C, F, A | JSON.stringify($values("C2:C7")) === JSON.stringify(["A","B","C","C","F","A"])
expr | Column C uses IF | /^=IF\(/.test($formula("C7") || "")
expr | IFS grades match | JSON.stringify($values("D2:D7")) === JSON.stringify(["A","B","C","C","F","A"])
expr | Column D uses IFS with a catch-all | /^=IFS\(/.test($formula("D6") || "") && $value("D6") === "F"
