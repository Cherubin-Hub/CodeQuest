## Money formatting
```jsx
<p>${snack.price.toFixed(2)}</p>        // 2.5 -> $2.50
```

## Callback prop to add items
```jsx
function ProductCard({ snack, onAdd }) {
  return <button onClick={() => onAdd(snack.id)}>Add to cart</button>;
}

<ProductCard key={snack.id} snack={snack} onAdd={addToCart} />
```

## Look up by id
```jsx
const snack = snacks.find((s) => s.id === id);
cart.some((item) => item.id === id);    // true if it's in the cart
```

## Quantities without mutation
```jsx
// +1
setCart(cart.map((item) =>
  item.id === id ? { ...item, qty: item.qty + 1 } : item
));

// -1, and drop items at 0
setCart(cart
  .map((item) => item.id === id ? { ...item, qty: item.qty - 1 } : item)
  .filter((item) => item.qty > 0));
```

## Derived totals (no extra state)
```jsx
let itemCount = 0;
let total = 0;
for (const item of cart) {
  itemCount += item.qty;
  total += getSnack(item.id).price * item.qty;
}
```

## Checkout form
```jsx
function handleCheckout(e) {
  e.preventDefault();
  if (cart.length === 0 || name.trim() === "") return;
  setOrderedBy(name);
  setCart([]);
  setName("");
}
```
