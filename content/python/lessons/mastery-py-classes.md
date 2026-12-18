---
title: Mastery Challenge
kind: mastery
---
=== theory
You can now design your own objects: an `__init__` to set them up, attributes that each object keeps, methods that enforce the rules, shared class attributes, and friendly printing. Let's put all of it into one class. The neighborhood arcade wants token cards that remember every load and every game played, just like a little bank account. Build it!
=== task
Create a class `TokenCard` with two class attributes: `bonus_threshold = 50` and `cards_issued = 0`.

- `__init__(self, owner)` stores `owner`, sets `balance` to `0` and `history` to an empty list, and adds 1 to `TokenCard.cards_issued`.
- `log(self, entry)` appends the text `entry` to `history`.
- `load(self, tokens)` adds `tokens` to the balance and logs `"load +<tokens>"`. If `tokens` is at least `bonus_threshold`, it also adds 5 bonus tokens and logs `"bonus +5"` (after the load entry). It returns the new balance.
- `play(self, game, cost)`: if `cost` is more than the balance, it logs `"denied <game>"` and returns `False`. Otherwise it subtracts `cost`, logs `"play <game> -<cost>"` and returns `True`.
- `__str__` returns `"<owner>: <balance> tokens"`.
- `__repr__` returns `"TokenCard('<owner>', balance=<balance>)"`.

Use `self.log(...)` inside `load` and `play`. The program at the bottom should print:

```
Mia: 53 tokens
Leo: 10 tokens
['load +60', 'bonus +5', 'play Space Rally -12']
['load +10', 'denied Pinball Party']
[TokenCard('Mia', balance=53), TokenCard('Leo', balance=10)]
Cards issued: 2
```
=== hint
In `load`, compare with `self.bonus_threshold`. In `play`, check `if cost > self.balance:` first and return early.
=== starter
class TokenCard:
    bonus_threshold = 50
    cards_issued = 0

    def __init__(self, owner):
        # Your code here
        pass

    def log(self, entry):
        # Your code here
        pass

    def load(self, tokens):
        # Your code here
        pass

    def play(self, game, cost):
        # Your code here
        pass

    # Add __str__ and __repr__ here


mia = TokenCard("Mia")
leo = TokenCard("Leo")
mia.load(60)
mia.play("Space Rally", 12)
leo.load(10)
leo.play("Pinball Party", 15)

print(mia)
print(leo)
print(mia.history)
print(leo.history)
print([mia, leo])
print("Cards issued:", TokenCard.cards_issued)
=== solution
class TokenCard:
    bonus_threshold = 50
    cards_issued = 0

    def __init__(self, owner):
        self.owner = owner
        self.balance = 0
        self.history = []
        TokenCard.cards_issued += 1

    def log(self, entry):
        self.history.append(entry)

    def load(self, tokens):
        self.balance += tokens
        self.log(f"load +{tokens}")
        if tokens >= self.bonus_threshold:
            self.balance += 5
            self.log("bonus +5")
        return self.balance

    def play(self, game, cost):
        if cost > self.balance:
            self.log(f"denied {game}")
            return False
        self.balance -= cost
        self.log(f"play {game} -{cost}")
        return True

    def __str__(self):
        return f"{self.owner}: {self.balance} tokens"

    def __repr__(self):
        return f"TokenCard({self.owner!r}, balance={self.balance})"


mia = TokenCard("Mia")
leo = TokenCard("Leo")
mia.load(60)
mia.play("Space Rally", 12)
leo.load(10)
leo.play("Pinball Party", 15)

print(mia)
print(leo)
print(mia.history)
print(leo.history)
print([mia, leo])
print("Cards issued:", TokenCard.cards_issued)
=== tests
expr | load adds tokens and the bonus | (lambda c: c.load(20) == 20 and c.load(50) == 75 and c.history == ["load +20", "load +50", "bonus +5"])(TokenCard("Ivy"))
expr | play spends tokens or refuses | (lambda c: (c.load(30), c.play("Snake", 8))[1] is True and c.play("Rally", 99) is False and c.balance == 22 and c.history[-2:] == ["play Snake -8", "denied Rally"])(TokenCard("Ola"))
expr | Every new card is counted | (lambda n: (TokenCard("Zed"), TokenCard.cards_issued == n + 1)[1])(TokenCard.cards_issued)
expr | Prints nicely with str and repr | str(TokenCard("Rey")) == "Rey: 0 tokens" and repr(TokenCard("Rey")) == "TokenCard('Rey', balance=0)"
code | Methods use self.log() | /self\.log\s*\(/
output | Prints the arcade report | Mia: 53 tokens\nLeo: 10 tokens\n['load +60', 'bonus +5', 'play Space Rally -12']\n['load +10', 'denied Pinball Party']\n[TokenCard('Mia', balance=53), TokenCard('Leo', balance=10)]\nCards issued: 2
