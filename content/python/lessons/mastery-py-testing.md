---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to think like a tester! The arcade's `podium()` function picks the top players for the prize wall, and it has a sneaky bug. Your mission: write a unittest suite that pins down every rule, use it to find the bug, and fix it. Your suite will then face a gang of broken versions. Choose your edge cases well, and it will catch every one.
=== task
The rules for `podium(scores: dict[str, int], places: int = 3) -> list[str]`:

1. It returns player names, highest score first.
2. Players with the **same score** are ordered alphabetically by name.
3. It returns at most `places` names, or fewer if there aren't enough players.
4. `places` below `1` raises `ValueError`.

Write `TestPodium(unittest.TestCase)` with **at least 4** tests that cover every rule. For the tie rule, put the tied players in the dict in *non*-alphabetical order, or the bug can hide.

Run the suite into `result` (the starter does it). Read the report, then fix `podium()` so the whole suite passes. Expected output:

```
Suite passed: True
```
=== hint
A key of `(-scores[name], name)` sorts by score descending, then name ascending. To see what failed, print `result.failures`.
=== starter
import io
import unittest


def podium(scores: dict[str, int], places: int = 3) -> list[str]:
    if places < 1:
        raise ValueError("places must be at least 1")
    ranked = sorted(scores, key=lambda name: scores[name], reverse=True)
    return ranked[:places]


class TestPodium(unittest.TestCase):
    # Your code here: at least 4 tests
    pass


suite = unittest.TestLoader().loadTestsFromTestCase(TestPodium)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Suite passed: {result.wasSuccessful()}")
=== solution
import io
import unittest


def podium(scores: dict[str, int], places: int = 3) -> list[str]:
    if places < 1:
        raise ValueError("places must be at least 1")
    ranked = sorted(scores, key=lambda name: (-scores[name], name))
    return ranked[:places]


class TestPodium(unittest.TestCase):
    def test_highest_score_first(self) -> None:
        self.assertEqual(podium({"Ivy": 50, "Bo": 90, "Cal": 70}), ["Bo", "Cal", "Ivy"])

    def test_ties_are_alphabetical(self) -> None:
        self.assertEqual(podium({"Zed": 80, "Ana": 80, "Moe": 80}), ["Ana", "Moe", "Zed"])

    def test_limits_to_places(self) -> None:
        scores = {"A": 1, "B": 2, "C": 3, "D": 4, "E": 5}
        self.assertEqual(podium(scores), ["E", "D", "C"])
        self.assertEqual(podium(scores, places=1), ["E"])

    def test_fewer_players_than_places(self) -> None:
        self.assertEqual(podium({"Solo": 10}), ["Solo"])
        self.assertEqual(podium({}), [])

    def test_rejects_zero_places(self) -> None:
        with self.assertRaises(ValueError):
            podium({"Ann": 3}, places=0)


suite = unittest.TestLoader().loadTestsFromTestCase(TestPodium)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Suite passed: {result.wasSuccessful()}")
=== tests
expr | podium() is fixed | podium({"Rex": 5, "Abe": 5, "Kim": 9}) == ["Kim", "Abe", "Rex"] and podium({"Rex": 5, "Abe": 5, "Kim": 9}, places=2) == ["Kim", "Abe"]
expr | The suite has at least 4 tests | result.testsRun >= 4
expr | Catches ties left in dict order | __import__("unittest.mock").mock.patch.dict(globals(), {"podium": lambda s, places=3: (_ for _ in ()).throw(ValueError("bad")) if places < 1 else sorted(s, key=lambda n: s[n], reverse=True)[:places]})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestPodium)).wasSuccessful())()
expr | Catches a missing limit and a reversed order | __import__("unittest.mock").mock.patch.dict(globals(), {"podium": lambda s, places=3: (_ for _ in ()).throw(ValueError("bad")) if places < 1 else sorted(s, key=lambda n: (-s[n], n))})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestPodium)).wasSuccessful())() and __import__("unittest.mock").mock.patch.dict(globals(), {"podium": lambda s, places=3: (_ for _ in ()).throw(ValueError("bad")) if places < 1 else sorted(s, key=lambda n: (s[n], n))[:places]})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestPodium)).wasSuccessful())()
expr | Catches a version that accepts 0 places | __import__("unittest.mock").mock.patch.dict(globals(), {"podium": lambda s, places=3: sorted(s, key=lambda n: (-s[n], n))[:max(places, 0)]})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestPodium)).wasSuccessful())()
output | Prints the suite result | Suite passed: True
