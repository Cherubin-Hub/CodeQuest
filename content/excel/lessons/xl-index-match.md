---
title: INDEX and MATCH
kind: theory_practice
xp: 10
---
=== theory
Before `XLOOKUP`, the flexible lookup was `INDEX` + `MATCH`, and you will meet it in many existing workbooks.

```text
=MATCH(lookup_value, lookup_array, 0)    position of the value (1, 2, 3...)
=INDEX(array, row_num, [col_num])        the value at that position
```

`MATCH(..., 0)` is an exact match and returns `#N/A` when nothing matches. Combine them:

```text
=INDEX(C2:C6, MATCH("Noah", B2:B6, 0))
```

**Two-way lookups.** Give `INDEX` a block plus two `MATCH`es, one for the row and one for the column:

```text
=INDEX(B2:E4, MATCH(zone, A2:A4, 0), MATCH(weight, B1:E1, 0))
```
=== task
The sheet holds a shipping rate card: zones in `A2:A4`, weight brackets in `B1:E1` (1, 5, 10, 20) and prices in `B2:E4`. `H1` holds a zone and `H2` a weight.
1. `H3`: the position of the zone in `H1` within `A2:A4`.
2. `H4`: the position of the weight in `H2` within `B1:E1`.
3. `H5`: the rate, using `INDEX` with `H3` and `H4`.
4. `H6`: one formula with `INDEX` and two `MATCH`es that returns the rate for `Zone C` at `20` kg.
=== hint
`H5: =INDEX(B2:E4,H3,H4)` and `H6: =INDEX(B2:E4,MATCH("Zone C",A2:A4,0),MATCH(20,B1:E1,0))`.
=== setup
A1: Zone | 1 | 5 | 10 | 20
A2: Zone A | 4.5 | 9 | 14 | 22
A3: Zone B | 6 | 11 | 17 | 27
A4: Zone C | 8 | 14 | 21 | 33
G1: Zone | Zone B
G2: Weight | 10
G3: Zone position
G4: Weight position
G5: Rate
G6: Zone C, 20 kg
=== starter
H3: =MATCH(H1,A2:A4,0)
=== solution
H3: =MATCH(H1,A2:A4,0)
H4: =MATCH(H2,B1:E1,0)
H5: =INDEX(B2:E4,H3,H4)
H6: =INDEX(B2:E4,MATCH("Zone C",A2:A4,0),MATCH(20,B1:E1,0))
=== tests
expr | H3 finds Zone B in position 2 | $value("H3") === 2
expr | H4 finds 10 kg in position 3 | $value("H4") === 3 && /MATCH\(/.test($formula("H4") || "")
expr | H5 returns the Zone B / 10 kg rate (17) | $value("H5") === 17 && /^=INDEX\(/.test($formula("H5") || "")
expr | H6 returns 33 | $value("H6") === 33
expr | H6 combines INDEX with two MATCHes | /^=INDEX\(/.test($formula("H6") || "") && (($formula("H6") || "").match(/MATCH\(/g) || []).length === 2
