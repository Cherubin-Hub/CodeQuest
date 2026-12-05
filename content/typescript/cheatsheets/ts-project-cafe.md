## Literal union for options
```ts
type Size = "small" | "medium" | "large";

function sizeExtra(size: Size): number {
  if (size === "small") return 0;
  if (size === "medium") return 0.5;
  return 1;
}
```

## Discriminated union
```ts
type DrinkOrder = { kind: "drink"; item: MenuItem; size: Size };
type FoodOrder = { kind: "food"; item: MenuItem; warmed: boolean };
type Order = DrinkOrder | FoodOrder;
```
The shared `kind` field tells the members apart.

## Switch with an exhaustive check
```ts
function orderPrice(order: Order): number {
  switch (order.kind) {
    case "drink":
      return order.item.price + sizeExtra(order.size);
    case "food":
      return order.item.price;
    default: {
      const unhandled: never = order;   // ✗ if a kind is missing
      return unhandled;
    }
  }
}
```

## Status union
```ts
type Status = "received" | "brewing" | "ready";
type Ticket = { id: number; orders: Order[]; status: Status };

ticket.status = "ready";   // ✓
ticket.status = "lost";    // ✗ not a Status
```

## Money formatting
| Code | Prints |
|---|---|
| `(5).toFixed(2)` | `5.00` |
| `` `$${(3.5).toFixed(2)}` `` | `$3.50` |
