---
title: Arrays, Slices, make, append, and copy
kind: theory_practice
xp: 10
---
=== theory
Go distinguishes fixed-size **arrays** (`[3]int{1, 2, 3}`) from dynamic **slices** (`[]int{1, 2, 3}`). You will use slices almost everywhere:
```go
nums := []int{10, 20, 30, 40}
mid := nums[1:3]            // [20 30]
nums = append(nums, 50)     // grow slice

buf := make([]int, 2, 5)    // len=2, cap=5
copied := copy(buf, mid)    // copies 2 elements
```
Inspect a slice's length and capacity with `len(s)` and `cap(s)`.
=== task
Inside `func main()`:
1. Create a fixed array `arr := [3]int{2, 4, 6}` and a slice `s := []int{10, 20, 30, 40}`.
2. Append `50` to `s` using `s = append(s, 50)`.
3. Slice `sub := s[1:3]` (`[20 30]`).
4. Allocate `dst := make([]int, 2, 4)` and call `n := copy(dst, sub)`.
5. Print `arr`, `dst`, and `len(dst), cap(dst), n` using:
   - `fmt.Println("arr:", arr)`
   - `fmt.Println("dst:", dst)`
   - `fmt.Printf("len=%d cap=%d copied=%d\n", len(dst), cap(dst), n)`
=== hint
Use `s = append(s, 50)`, `sub := s[1:3]`, `dst := make([]int, 2, 4)`, and `n := copy(dst, sub)`.
=== starter
package main

import "fmt"

func main() {
  arr := [3]int{2, 4, 6}
  s := []int{10, 20, 30, 40}
  // Append 50, take s[1:3], make dst with len 2 cap 4, copy into dst, and print
  _ = arr
  _ = s
}
=== solution
package main

import "fmt"

func main() {
  arr := [3]int{2, 4, 6}
  s := []int{10, 20, 30, 40}
  s = append(s, 50)
  sub := s[1:3]
  dst := make([]int, 2, 4)
  n := copy(dst, sub)
  fmt.Println("arr:", arr)
  fmt.Println("dst:", dst)
  fmt.Printf("len=%d cap=%d copied=%d\n", len(dst), cap(dst), n)
}
=== tests
output | Prints array, copied slice, and len/cap/copied | arr: [2 4 6]\ndst: [20 30]\nlen=2 cap=4 copied=2
code | Uses make, append, slicing, and copy | /\bappend\s*\([\s\S]*\bmake\s*\([\s\S]*\bcopy\s*\(/
