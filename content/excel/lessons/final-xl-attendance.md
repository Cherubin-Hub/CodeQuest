---
title: Final Challenge: Attendance Tracker
kind: mastery
xp: 25
gems: 5
---
=== theory
An attendance tracker uses codes (`P` present, `L` late, `A` absent) and turns them into numbers with `COUNTIF`, then into decisions with `IF`, then into readable labels with `TEXT`. Each step stays in its own column so a teacher can see why a student is flagged.
=== task
The sheet holds one week of attendance codes for five students (`B2:F6`, Monday to Friday).
1. `G2:G6` (Present): how many `P` codes each student has.
2. `H2:H6` (Late): how many `L` codes.
3. `I2:I6` (Rate): (present + late) / number of days recorded (`COUNTA` of the row).
4. `J2:J6` (Status): `OK` if the rate is at least 0.8, `Watch` if at least 0.6, otherwise `Alert`.
5. `K2:K6` (Label): the name, `: ` and the rate as a whole percentage, e.g. `Ana: 100%`.
6. `B8`: how many students were absent on Friday; `B9`: how many students are on `Alert`.
=== hint
`I2:I6: =(G2+H2)/COUNTA(B2:F2)`, `K2:K6: =A2&": "&TEXT(I2,"0%")`, `B9: =COUNTIF(J2:J6,"Alert")`.
=== setup
A1: Student | Mon | Tue | Wed | Thu | Fri | Present | Late | Rate | Status | Label
A2: Ana | P | P | P | P | P
A3: Ben | P | A | L | P | A
A4: Cara | L | P | P | P | A
A5: Dev | A | A | P | A | L
A6: Eli | P | P | A | P | P
A8: Absent Friday
A9: On alert
=== starter
G2:G6: =COUNTIF(B2:F2,"P")
=== solution
G2:G6: =COUNTIF(B2:F2,"P")
H2:H6: =COUNTIF(B2:F2,"L")
I2:I6: =(G2+H2)/COUNTA(B2:F2)
J2:J6: =IF(I2>=0.8,"OK",IF(I2>=0.6,"Watch","Alert"))
K2:K6: =A2&": "&TEXT(I2,"0%")
B8: =COUNTIF(F2:F6,"A")
B9: =COUNTIF(J2:J6,"Alert")
=== tests
expr | Present counts are 5, 2, 3, 1, 4 | JSON.stringify($values("G2:G6")) === "[5,2,3,1,4]"
expr | Late counts are 0, 1, 1, 1, 0 | JSON.stringify($values("H2:H6")) === "[0,1,1,1,0]"
expr | Rates are 1, 0.6, 0.8, 0.4, 0.8 | JSON.stringify($values("I2:I6")) === "[1,0.6,0.8,0.4,0.8]"
expr | Statuses are OK, Watch, OK, Alert, OK | JSON.stringify($values("J2:J6")) === JSON.stringify(["OK","Watch","OK","Alert","OK"])
expr | Labels show whole percentages | JSON.stringify($values("K2:K6")) === JSON.stringify(["Ana: 100%","Ben: 60%","Cara: 80%","Dev: 40%","Eli: 80%"])
expr | 2 absences on Friday, 1 student on alert | $value("B8") === 2 && $value("B9") === 1
