---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put every variable type to work! Strings, ints, floats, booleans and `None` all live side by side in real programs. Let's build a player profile card.
=== task
Create these variables:

| Variable | Value |
|----------|-------|
| `username` | `"pixel_fox"` |
| `level` | `12` |
| `win_rate` | `0.75` |
| `is_online` | `True` |
| `guild` | `None` |

Also create `tag` by joining `"@"` and `username` with `+`, and `tag_length` holding `len(tag)`.

Then print exactly these lines (use commas in `print()` to mix text and values):

```
Profile: @pixel_fox
Tag length: 10
Level: 12
Win rate: 0.75
Online: True
Guild: None
```
=== hint
`print("Tag length:", tag_length)` - the comma adds the space after the colon.
=== starter
# Build the profile variables here
# Your code here
=== solution
username = "pixel_fox"
level = 12
win_rate = 0.75
is_online = True
guild = None
tag = "@" + username
tag_length = len(tag)
print("Profile:", tag)
print("Tag length:", tag_length)
print("Level:", level)
print("Win rate:", win_rate)
print("Online:", is_online)
print("Guild:", guild)
=== tests
expr | Variables have the right types | isinstance(level, int) and isinstance(win_rate, float) and is_online is True and guild is None
expr | tag is built from username | tag == "@pixel_fox" and tag_length == 10
code | Uses len() | /len\s*\(\s*tag\s*\)/
output | Prints the full profile | Profile: @pixel_fox\nTag length: 10\nLevel: 12\nWin rate: 0.75\nOnline: True\nGuild: None
