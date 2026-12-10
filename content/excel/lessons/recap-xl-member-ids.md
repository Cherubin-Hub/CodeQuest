---
title: Recap: Club Member Cards
kind: mastery
xp: 25
gems: 5
---
=== theory
Text and date functions shine together. A member card might combine:
- an ID built from parts of the name and the join year: `UPPER(LEFT(A2,1)&LEFT(B2,3))&"-"&YEAR(C2)`,
- an email address in lowercase,
- a renewal date one year later with `EDATE` (it returns a date serial number, so in Excel you give that column a Date format),
- a friendly sentence using `PROPER` and `TEXT(date, "mmmm yyyy")`.

Build each piece in its own column first; nest only when each part works.
=== task
The sheet lists members: `First` (A), `Last` (B), `Joined` date (C), rows 2 to 4. The names are typed inconsistently.
1. `E2:E4` (Member ID): first letter of the first name + first 3 letters of the last name, all capitals, then `-` and the join year. Example: `ALOV-2021`.
2. `F2:F4` (Email): `first.last@club.org` in lowercase.
3. `G2:G4` (Renewal): the date 12 months after joining.
4. `H2:H4` (Welcome): `Welcome Ada! Member since June 2021` (first name in proper case, month name and year from the join date).
=== hint
`F2:F4: =LOWER(A2&"."&B2)&"@club.org"` and `H2:H4: ="Welcome "&PROPER(A2)&"! Member since "&TEXT(C2,"mmmm yyyy")`.
=== setup
A1: First | Last | Joined | | Member ID | Email | Renewal | Welcome
A2: ada | lovelace | 2021-06-14
A3: Grace | HOPPER | 2022-11-03
A4: alan | Turing | 2023-01-30
=== starter
E2:E4: =LEFT(A2,1)&LEFT(B2,3)&"-"&YEAR(C2)
=== solution
E2:E4: =UPPER(LEFT(A2,1)&LEFT(B2,3))&"-"&YEAR(C2)
F2:F4: =LOWER(A2&"."&B2)&"@club.org"
G2:G4: =EDATE(C2,12)
H2:H4: ="Welcome "&PROPER(A2)&"! Member since "&TEXT(C2,"mmmm yyyy")
=== tests
expr | Member IDs are ALOV-2021, GHOP-2022, ATUR-2023 | JSON.stringify($values("E2:E4")) === JSON.stringify(["ALOV-2021","GHOP-2022","ATUR-2023"])
expr | Emails are lowercase | JSON.stringify($values("F2:F4")) === JSON.stringify(["ada.lovelace@club.org","grace.hopper@club.org","alan.turing@club.org"])
expr | Renewal dates are one year after joining (serials 44726, 45233, 45321) | JSON.stringify($values("G2:G4")) === "[44726,45233,45321]"
expr | Renewal uses EDATE | /EDATE\(/.test($formula("G3") || "")
expr | Welcome messages are built from the data | $value("H2") === "Welcome Ada! Member since June 2021" && $value("H3") === "Welcome Grace! Member since November 2022"
