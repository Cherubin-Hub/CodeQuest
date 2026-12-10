## Logical Functions
- Comparisons `=` `<>` `<` `>` `<=` `>=` return TRUE/FALSE; text comparisons ignore case.
- `=IF(test, value_if_true, value_if_false)`; text results need quotes or you get `#NAME?`.
- `AND(...)` all TRUE, `OR(...)` any TRUE, `NOT(x)` flips. Excel has no `&&`/`||`.
- Nested IF: test the highest threshold first. `=IFS(t1,v1, t2,v2, TRUE,"else")`; no match gives `#N/A`.
- Stack rules with `+IF(cond, fee, 0)`.
