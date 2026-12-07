---
title: Loops, break, and continue
kind: theory_practice
xp: 10
---
=== theory
Java provides `for`, `while`, and `do-while` loops:
- `for (int i = 1; i <= 5; i++)`: counter-driven iteration
- `while (cond)`: checks condition before each iteration
- `do { ... } while (cond);`: always runs the body at least once
Use `continue` to skip to the next iteration and `break` to exit the loop early.
=== task
Inside `main`:
1. Use a `for` loop from `1` to `10`: skip even numbers with `continue`, stop if `i > 7` with `break`, and sum the remaining odd numbers (`1 + 3 + 5 + 7 = 16`) into `int sum`.
2. Use a `do-while` loop starting at `int countdown = 3;` that decrements `countdown` and appends to `String log` (or counts iterations `int steps = 0;`) until `countdown == 0`.
3. Print `"sum=" + sum + " steps=" + steps`.
=== hint
In the `for` loop: `if (i % 2 == 0) continue; if (i > 7) break; sum += i;`.
=== starter
public class Main {
  public static void main(String[] args) {
    int sum = 0;
    // for loop from 1 to 10 using continue and break

    int countdown = 3;
    int steps = 0;
    // do-while loop decrementing countdown and incrementing steps

    System.out.println("sum=" + sum + " steps=" + steps);
  }
}
=== solution
public class Main {
  public static void main(String[] args) {
    int sum = 0;
    for (int i = 1; i <= 10; i++) {
      if (i % 2 == 0) continue;
      if (i > 7) break;
      sum += i;
    }

    int countdown = 3;
    int steps = 0;
    do {
      steps++;
      countdown--;
    } while (countdown > 0);

    System.out.println("sum=" + sum + " steps=" + steps);
  }
}
=== tests
output | Prints sum=16 steps=3 | sum=16 steps=3
code | Uses for with continue/break and do-while | /\bfor\s*\([\s\S]*\bcontinue\b[\s\S]*\bbreak\b[\s\S]*\bdo\s*\{[\s\S]*\}\s*while\b/