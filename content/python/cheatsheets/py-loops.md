## for with range()
```python
for i in range(3):          # 0 1 2
    print(i)
for i in range(2, 6):       # 2 3 4 5
    print(i)
for i in range(10, 0, -2):  # 10 8 6 4 2
    print(i)
```

## while
```python
fuel = 3
while fuel > 0:
    fuel -= 1               # change the condition!
```

## break and continue
```python
for n in range(1, 10):
    if n == 2:
        continue            # skip this round
    if n == 5:
        break               # leave the loop
```

## Accumulators
```python
total = 0                   # 1 for products
count = 0
for n in range(1, 11):
    total += n
    if n % 2 == 0:
        count += 1
```

## Building text
```python
line = ""                   # start empty
for i in range(3):
    line += "*"             # line is now "***"
print("top" + "\n" + "end")  # "\n" starts a new line
```

## pass
```python
for n in range(5):
    pass                    # do nothing: holds the spot for code
```

## Nested loops
```python
for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end=" ")
    print()
```

## Looping over a string
```python
for ch in "hello":
    if ch in "aeiou":
        print(ch)
```
