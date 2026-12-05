## Project files
```text
app/
  layout.jsx              header + cart count
  page.jsx                catalog
  actions.js              addToCart, placeOrder
  plants/[id]/page.jsx    plant page
  checkout/page.jsx       order + total
  thank-you/page.jsx
  api/stock/[id]/route.js stock JSON
components/
  StockButton.jsx         "use client"
proxy.js                  guards /checkout
```

## A cart in a cookie
```js
const current = cookieStore.get("cart")?.value;
const ids = current ? current.split(",") : [];
ids.push(formData.get("id"));
cookieStore.set("cart", ids.join(","));
revalidatePath("/", "layout");
```
`"pilea,monstera"` ↔ `["pilea", "monstera"]`

## revalidatePath
| Call | Refreshes |
|---|---|
| `revalidatePath("/")` | The home page |
| `revalidatePath("/", "layout")` | Everything below the root layout |

## Count in the layout
```jsx
export default async function RootLayout({ children }) {
  const cart = (await cookies()).get("cart")?.value;
  const count = cart ? cart.split(",").length : 0;
}
```

## Client button + route handler
```jsx
async function check() {
  const res = await fetch(`/api/stock/${id}`);
  const data = await res.json();
  setStock(data.stock);
}
```

## Loading many items at once
```js
const items = await Promise.all(ids.map((id) => getPlant(id)));
const total = items.reduce((sum, plant) => sum + plant.price, 0);
```

## Finishing the order
```js
export async function placeOrder() {
  (await cookies()).delete("cart");
  redirect("/thank-you");
}
```
