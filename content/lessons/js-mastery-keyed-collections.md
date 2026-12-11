---
title: Club Attendance Report
kind: mastery
---
=== theory
🏃 **Running club!** Members tap in at every session, sometimes twice on the same day. Build an attendance report that counts each member's distinct days, using a Map for members and a Set for days.
=== task
Write `attendanceReport(checkIns)`. Each check-in is `{ member, day }` (both strings).

Return an array of `{ member, days }`, one per member, where `days` is the number of **distinct** days that member checked in. Order members by their **first** check-in. Return `[]` for no check-ins and do not change the input.

```js
attendanceReport([
  { member: "Ana", day: "Mon" },
  { member: "Ben", day: "Mon" },
  { member: "Ana", day: "Mon" },
  { member: "Ana", day: "Wed" },
]);
// [{ member: "Ana", days: 2 }, { member: "Ben", days: 1 }]
```
=== hint
Map each member to a Set of days. A Map keeps keys in first-insertion order, and a Set ignores repeated days.
=== starter
function attendanceReport(checkIns) {
  // Your code here
}
=== solution
function attendanceReport(checkIns) {
    const byMember = new Map();
    for (const { member, day } of checkIns) {
        if (!byMember.has(member))
            byMember.set(member, new Set());
        byMember.get(member).add(day);
    }
    return [...byMember].map(([member, days]) => ({ member, days: days.size }));
}
=== tests
expr | Counts distinct days per member | JSON.stringify(attendanceReport([{member:"Ana",day:"Mon"},{member:"Ben",day:"Mon"},{member:"Ana",day:"Mon"},{member:"Ana",day:"Wed"}]))==='[{"member":"Ana","days":2},{"member":"Ben","days":1}]'
expr | Orders by first check-in | attendanceReport([{member:"Zed",day:"1"},{member:"Amy",day:"1"},{member:"Zed",day:"2"},{member:"Amy",day:"2"},{member:"Amy",day:"3"}]).map(r=>r.member+r.days).join()==="Zed2,Amy3"
expr | Handles empty input | Array.isArray(attendanceReport([]))&&attendanceReport([]).length===0
expr | Handles unusual member names | (()=>{const r=attendanceReport([{member:"__proto__",day:"Mon"},{member:"constructor",day:"Mon"},{member:"__proto__",day:"Tue"}]);return r.length===2&&r[0].member==="__proto__"&&r[0].days===2&&r[1].days===1;})()
expr | Does not change the input | (()=>{const a=[{member:"A",day:"x"},{member:"A",day:"x"}],before=JSON.stringify(a);attendanceReport(a);return JSON.stringify(a)===before;})()
code | Uses a Map and a Set | /new Map[\s\S]*new Set|new Set[\s\S]*new Map/
