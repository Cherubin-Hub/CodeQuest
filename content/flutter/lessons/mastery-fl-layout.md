---
title: Challenge: Course Banner Card
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Scaffold`, `Padding`, `Container`, `BoxDecoration`, `Column`, `Row`, `Expanded`, `SizedBox`, and `TextStyle` to build a polished **Course Banner Card**.
=== task
Inside `MaterialApp` -> `Scaffold` (`appBar: AppBar(title: Text('Course Overview'))`):
1. Wrap the `body` in `Padding(padding: EdgeInsets.all(16), child: ...)`
2. Render a `Container` with `padding: EdgeInsets.all(16)` and `decoration: BoxDecoration(color: Colors.indigo, borderRadius: BorderRadius.circular(14))`
3. Inside the `Container`, place a `Column(crossAxisAlignment: CrossAxisAlignment.start)` containing:
   - `Text('Flutter Basics', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white))`
   - `SizedBox(height: 12)`
   - A `Row(mainAxisAlignment: MainAxisAlignment.spaceBetween)` with:
     - `Expanded(child: Text('10 Chapters', style: TextStyle(color: Colors.white)))`
     - `Text('Beginner', style: TextStyle(color: Colors.amber, fontWeight: FontWeight.bold))`
=== hint
Nest `Column` inside the decorated `Container`, then put the `Text`, `SizedBox(height: 12)`, and `Row` inside `Column.children`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Course Overview')),
        body: Padding(
          padding: EdgeInsets.all(16),
          // Build the decorated Container banner here
          child: SizedBox(),
        ),
      ),
    ),
  );
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Course Overview')),
        body: Padding(
          padding: EdgeInsets.all(16),
          child: Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.indigo,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Flutter Basics',
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
                SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        '10 Chapters',
                        style: TextStyle(color: Colors.white),
                      ),
                    ),
                    Text(
                      'Beginner',
                      style: TextStyle(
                        color: Colors.amber,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    ),
  );
}
=== tests
expr | Renders AppBar and rounded indigo Container | $el("[data-widget='AppBar']").textContent.includes("Course Overview") && $el("[data-widget='Container']").style.borderRadius === "14px"
expr | Displays title, chapters, and Beginner label | $text().includes("Flutter Basics") && $text().includes("10 Chapters") && $text().includes("Beginner")
expr | Uses Column, Row, and Expanded | $exists("[data-widget='Column']") && $exists("[data-widget='Row']") && $el("[data-widget='Row']").children[0].style.flex.startsWith("1")
code | Uses BoxDecoration and SizedBox | /BoxDecoration\([\s\S]*BorderRadius\.circular\(14\)[\s\S]*SizedBox\(/
