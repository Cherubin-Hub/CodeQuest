## Creating lists
```python
gear = ["helmet", "boots", "cape"]
mixed = ["Zip", 3, True]
empty = []
print(gear)   # ['helmet', 'boots', 'cape']
```

## Indexing
```python
gear[0]    # 'helmet'  (first, counting from 0)
gear[-1]   # 'cape'    (last)
gear[3]    # IndexError: list index out of range
```

## Changing items
```python
gear[1] = "sandals"
levels = [1, 2, 3]
levels[0] += 10      # [11, 2, 3]
```

## Adding
```python
gear.append("ring")      # add to the end
gear.insert(0, "map")    # add at index 0
```

## Lists inside functions
```python
def add_guest(names, guest):
    names.append(guest)  # changes the list itself

party = ["Ada"]
add_guest(party, "Bo")   # party is now ['Ada', 'Bo']

b = party                # a second name, not a copy
b.append("Cy")           # party changes too
```

## Removing
```python
gear.remove("cape")      # first matching value (ValueError if missing)
last = gear.pop()        # remove + return last item
first = gear.pop(0)      # remove + return item at index 0
```

## Length and membership
```python
len(gear)                # number of items
"ring" in gear           # True / False
"axe" not in gear
```
