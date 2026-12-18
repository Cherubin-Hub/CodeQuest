## Slicing
```python
gems = ["ruby", "opal", "jade", "onyx", "topaz"]
gems[1:3]   # ['opal', 'jade']  (stop is not included)
gems[:2]    # ['ruby', 'opal']
gems[2:]    # ['jade', 'onyx', 'topaz']
gems[-2:]   # ['onyx', 'topaz'] (last 2)
gems[::2]   # ['ruby', 'jade', 'topaz'] (every 2nd)
gems[::-1]  # reversed copy
copy = gems[:]  # a real, separate copy
```

## sort() vs sorted()
| Tool | Changes original? | Returns |
|---|---|---|
| `nums.sort()` | yes | `None` |
| `sorted(nums)` | no | new sorted list |

```python
nums = [7, 2, 9]
top = sorted(nums, reverse=True)  # [9, 7, 2], nums unchanged
nums.sort()                       # nums is now [2, 7, 9]
nums = nums.sort()                # ❌ nums becomes None
sorted(["kiwi", "Plum", "apple"]) # ['Plum', 'apple', 'kiwi'] (capitals first)
```

## min / max / sum
```python
cups = [2, 4, 3]
min(cups)               # 2
max(cups)               # 4
sum(cups)               # 9
sum(cups) / len(cups)   # 3.0 (average)
```

## Top N pattern
```python
best_three = sorted(scores, reverse=True)[:3]
```
