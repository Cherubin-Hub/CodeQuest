---
title: Arrays and Arrays Utilities
kind: theory_practice
xp: 10
---
=== theory
Java arrays have a fixed length stored in `.length` (a field, not a method):
```java
int[] scores = {92, 75, 88};
int[] empty = new int[4]; // filled with 0s
int[] extra = new int[]{10, 20};
```
Iterate cleanly with the enhanced `for (int s : scores)` loop, and use `java.util.Arrays` for `Arrays.sort(scores)` and `Arrays.toString(scores)`.
=== task
Inside `main`:
1. Declare `int[] nums = new int[]{40, 10, 30, 20};`.
2. Sort `nums` in-place with `Arrays.sort(nums);`.
3. Use an enhanced `for (int n : nums)` loop to compute `int total`.
4. Print `"Sorted=" + Arrays.toString(nums)` and `"Len=" + nums.length + " Total=" + total`.
=== hint
Call `Arrays.sort(nums);` first, then loop `for (int n : nums) { total += n; }`.
=== starter
import java.util.Arrays;

public class Main {
  public static void main(String[] args) {
    int[] nums = new int[]{40, 10, 30, 20};
    // Sort nums, sum with enhanced for, and print Sorted and Len/Total
  }
}
=== solution
import java.util.Arrays;

public class Main {
  public static void main(String[] args) {
    int[] nums = new int[]{40, 10, 30, 20};
    Arrays.sort(nums);
    int total = 0;
    for (int n : nums) {
      total += n;
    }
    System.out.println("Sorted=" + Arrays.toString(nums));
    System.out.println("Len=" + nums.length + " Total=" + total);
  }
}
=== tests
output | Prints sorted array, length, and total | Sorted=[10, 20, 30, 40]\nLen=4 Total=100
code | Uses Arrays.sort, Arrays.toString, .length, and enhanced for | /Arrays\.sort[\s\S]*for\s*\(\s*int\s+\w+\s*:[\s\S]*Arrays\.toString[\s\S]*\.length\b/