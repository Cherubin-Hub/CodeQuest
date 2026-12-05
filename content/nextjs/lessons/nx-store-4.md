---
title: Step 4: Protected Checkout
kind: theory_practice
xp: 15
---
=== theory
The last piece of Leafy Corner is the checkout. Opening `/checkout` with an empty cart makes no sense, so a `proxy.js` sends those visitors back to the catalog before the page even renders.

The checkout page reads the cart cookie, loads every plant in it (`Promise.all` runs the lookups together), and shows the order with a total. Its form calls a `placeOrder` action that **deletes** the cart cookie and redirects to a thank-you page.

```js
const items = await Promise.all(ids.map((id) => getPlant(id)));
const total = items.reduce((sum, plant) => sum + plant.price, 0);
```

After that, the cart cookie is gone, so the proxy guards `/checkout` again. A full shop loop, built from pieces you know!
=== task
1. Create `proxy.js`: when the request has no `cart` cookie, redirect to `/`; otherwise continue. Use `matcher: "/checkout"`.
2. In `app/actions.js`, add `placeOrder()`: delete the `cart` cookie, then `redirect("/thank-you")`.
3. Create `app/checkout/page.jsx`: read the `cart` cookie, load each plant, and show an `h1` `Checkout`, a `<ul className="order">` with one `<li>` per item showing its `name`, `<p className="total">Total: ${total}</p>`, and a form with `action={placeOrder}` and a button `Place order`.
4. Create `app/thank-you/page.jsx` with the `h1` `Thanks for your order!`.
=== hint
Items can repeat (two Pileas), so use the index in the key: `key={index}` with `items.map((plant, index) => ...)`.
=== setup
==> lib/plants.js <==
export const plants = [
  { id: "monstera", name: "Monstera", price: 28, light: "Bright, indirect", stock: 5 },
  { id: "snake-plant", name: "Snake Plant", price: 18, light: "Low to bright", stock: 0 },
  { id: "pilea", name: "Pilea", price: 12, light: "Bright, indirect", stock: 9 },
];

export async function getPlants() {
  return plants;
}

export async function getPlant(id) {
  return plants.find((plant) => plant.id === id) ?? null;
}
=== starter
==> app/layout.jsx <==
import Link from "next/link";
import { cookies } from "next/headers";

export const metadata = {
  title: "Leafy Corner",
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const cart = cookieStore.get("cart")?.value;
  const count = cart ? cart.split(",").length : 0;
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Leafy Corner</Link>
          <span className="cart-count">Cart: {count}</span>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getPlants } from "@/lib/plants";

export default async function Home() {
  const plants = await getPlants();
  return (
    <main>
      <h1>Our Plants</h1>
      <ul className="catalog">
        {plants.map((plant) => (
          <li key={plant.id}>
            <Link href={`/plants/${plant.id}`}>{plant.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/plants/[id]/page.jsx <==
import { notFound } from "next/navigation";
import { getPlant } from "@/lib/plants";
import { addToCart } from "@/app/actions";
import StockButton from "@/components/StockButton";

export default async function PlantPage({ params }) {
  const { id } = await params;
  const plant = await getPlant(id);
  if (!plant) {
    notFound();
  }
  return (
    <main>
      <h1>{plant.name}</h1>
      <p className="price">${plant.price}</p>
      <p>Light: {plant.light}</p>
      <form action={addToCart}>
        <input type="hidden" name="id" value={plant.id} />
        <button>Add to cart</button>
      </form>
      <StockButton id={plant.id} />
    </main>
  );
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function addToCart(formData) {
  const cookieStore = await cookies();
  const current = cookieStore.get("cart")?.value;
  const ids = current ? current.split(",") : [];
  ids.push(formData.get("id"));
  cookieStore.set("cart", ids.join(","));
  revalidatePath("/", "layout");
}

// Step 4: add the placeOrder action here

==> app/api/stock/[id]/route.js <==
import { NextResponse } from "next/server";
import { getPlant } from "@/lib/plants";

export async function GET(request, { params }) {
  const { id } = await params;
  const plant = await getPlant(id);
  if (!plant) {
    return NextResponse.json({ error: "Unknown plant" }, { status: 404 });
  }
  return NextResponse.json({ id: plant.id, stock: plant.stock });
}

==> components/StockButton.jsx <==
"use client";
import { useState } from "react";

export default function StockButton({ id }) {
  const [stock, setStock] = useState(null);

  async function check() {
    const res = await fetch(`/api/stock/${id}`);
    const data = await res.json();
    setStock(data.stock);
  }

  return (
    <div>
      <button className="check-stock" onClick={check}>Check stock</button>
      {stock !== null && (
        <p className="stock">{stock > 0 ? `In stock: ${stock}` : "Sold out"}</p>
      )}
    </div>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";
import { cookies } from "next/headers";

export const metadata = {
  title: "Leafy Corner",
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const cart = cookieStore.get("cart")?.value;
  const count = cart ? cart.split(",").length : 0;
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Leafy Corner</Link>
          <span className="cart-count">Cart: {count}</span>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getPlants } from "@/lib/plants";

export default async function Home() {
  const plants = await getPlants();
  return (
    <main>
      <h1>Our Plants</h1>
      <ul className="catalog">
        {plants.map((plant) => (
          <li key={plant.id}>
            <Link href={`/plants/${plant.id}`}>{plant.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/plants/[id]/page.jsx <==
import { notFound } from "next/navigation";
import { getPlant } from "@/lib/plants";
import { addToCart } from "@/app/actions";
import StockButton from "@/components/StockButton";

export default async function PlantPage({ params }) {
  const { id } = await params;
  const plant = await getPlant(id);
  if (!plant) {
    notFound();
  }
  return (
    <main>
      <h1>{plant.name}</h1>
      <p className="price">${plant.price}</p>
      <p>Light: {plant.light}</p>
      <form action={addToCart}>
        <input type="hidden" name="id" value={plant.id} />
        <button>Add to cart</button>
      </form>
      <StockButton id={plant.id} />
    </main>
  );
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addToCart(formData) {
  const cookieStore = await cookies();
  const current = cookieStore.get("cart")?.value;
  const ids = current ? current.split(",") : [];
  ids.push(formData.get("id"));
  cookieStore.set("cart", ids.join(","));
  revalidatePath("/", "layout");
}

export async function placeOrder() {
  const cookieStore = await cookies();
  cookieStore.delete("cart");
  redirect("/thank-you");
}

==> app/api/stock/[id]/route.js <==
import { NextResponse } from "next/server";
import { getPlant } from "@/lib/plants";

export async function GET(request, { params }) {
  const { id } = await params;
  const plant = await getPlant(id);
  if (!plant) {
    return NextResponse.json({ error: "Unknown plant" }, { status: 404 });
  }
  return NextResponse.json({ id: plant.id, stock: plant.stock });
}

==> components/StockButton.jsx <==
"use client";
import { useState } from "react";

export default function StockButton({ id }) {
  const [stock, setStock] = useState(null);

  async function check() {
    const res = await fetch(`/api/stock/${id}`);
    const data = await res.json();
    setStock(data.stock);
  }

  return (
    <div>
      <button className="check-stock" onClick={check}>Check stock</button>
      {stock !== null && (
        <p className="stock">{stock > 0 ? `In stock: ${stock}` : "Sold out"}</p>
      )}
    </div>
  );
}

==> proxy.js <==
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("cart")) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/checkout",
};

==> app/checkout/page.jsx <==
import { cookies } from "next/headers";
import { getPlant } from "@/lib/plants";
import { placeOrder } from "@/app/actions";

export default async function CheckoutPage() {
  const cookieStore = await cookies();
  const ids = (cookieStore.get("cart")?.value ?? "").split(",").filter(Boolean);
  const items = await Promise.all(ids.map((id) => getPlant(id)));
  const total = items.reduce((sum, plant) => sum + plant.price, 0);
  return (
    <main>
      <h1>Checkout</h1>
      <ul className="order">
        {items.map((plant, index) => (
          <li key={index}>{plant.name}</li>
        ))}
      </ul>
      <p className="total">Total: ${total}</p>
      <form action={placeOrder}>
        <button>Place order</button>
      </form>
    </main>
  );
}

==> app/thank-you/page.jsx <==
export default function ThankYouPage() {
  return (
    <main>
      <h1>Thanks for your order!</h1>
    </main>
  );
}
=== tests
expr | /checkout with an empty cart redirects to the catalog | (await $visit("/checkout"), $path() === "/")
expr | With two plants in the cart, checkout lists them | (await $visit("/plants/pilea"), await $submit("form"), await $visit("/plants/monstera"), await $submit("form"), await $visit("/checkout"), $path() === "/checkout" && $$("ul.order li").map((li) => li.textContent).join(",") === "Pilea,Monstera")
expr | The total adds up the prices | (await $visit("/plants/pilea"), await $submit("form"), await $visit("/plants/pilea"), await $submit("form"), await $visit("/plants/snake-plant"), await $submit("form"), await $visit("/checkout"), $text(".total") === "Total: $42")
expr | Placing the order clears the cart and shows the thank-you page | (await $visit("/plants/pilea"), await $submit("form"), await $visit("/checkout"), await $submit("form"), $path() === "/thank-you" && $text("h1") === "Thanks for your order!" && $cookie("cart") === undefined)
expr | After ordering, /checkout is guarded again | (await $visit("/plants/pilea"), await $submit("form"), await $visit("/checkout"), await $submit("form"), await $visit("/checkout"), $path() === "/")
