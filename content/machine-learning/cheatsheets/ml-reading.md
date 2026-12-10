## Project Reading
- Ask of every line: **what data has this seen?** Fitted steps may only see training rows.
- Test values outside 0-1 after min-max scaling are normal; never seeing them is suspicious.
- Check metric denominators: precision uses **FP**, recall uses **FN**.
- Pick models with the metric that matches the goal (e.g. F1 for rare classes), not accuracy by habit.
- Log the loss every epoch: a rising loss means a wrong sign or a too-large learning rate.
- The gradient of `b` has no `x`, and updates always subtract `lr * gradient`.
