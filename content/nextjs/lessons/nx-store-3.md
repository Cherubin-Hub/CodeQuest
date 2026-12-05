---
title: Step 3: Live Stock Check
kind: theory_practice
xp: 15
---
=== theory
Stock changes all day, so shoppers should be able to check it right when they need it, without reloading the whole page.

That's a job for a **route handler** plus a small **Client Component**. The handler at `app/api/stock/[id]/route.js` answers with fresh JSON for one plant. The button component calls it with `fetch` when clicked and keeps the answer in state:

```jsx
async function check() {
  const res = await fetch(`/api/stock/${id}`);
  const data = await res.json();
  setStock(data.stock);
}
```

The plant page stays a Server Component and simply renders `<StockButton id={plant.id} />`. Passing a string prop from server to client is perfectly fine.
=== task
1. Create `app/api/stock/[id]/route.js` with a `GET` handler that awaits `params`, finds the plant with `getPlant(id)` and returns `{ id, stock }`. For an unknown id, return `{ error: "Unknown plant" }` with status **404**.
2. Create the Client Component `components/StockButton.jsx` that receives an `id` prop and renders `<button className="check-stock">Check stock</button>`. When clicked, it fetches `/api/stock/{id}` and stores `stock` in state.
3. After a check, it also shows `<p className="stock">`: `In stock: {stock}` when stock is above 0, otherwise `Sold out`. Show nothing before the first check.
4. Render `<StockButton id={plant.id} />` on the plant page.
=== hint
Start the state as `null`, and only render the paragraph when `stock !== null`.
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
      {/* Step 3: render the StockButton here */}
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

export async function addToCart(formData) {
  const cookieStore = await cookies();
  const current = cookieStore.get("cart")?.value;
  const ids = current ? current.split(",") : [];
  ids.push(formData.get("id"));
  cookieStore.set("cart", ids.join(","));
  revalidatePath("/", "layout");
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
=== tests
expr | GET /api/stock/monstera returns stock 5 | ((r) => r.status === 200 && r.json?.stock === 5 && r.json?.id === "monstera")(await $fetch("/api/stock/monstera"))
expr | An unknown plant gets a 404 with an error | ((r) => r.status === 404 && r.json?.error === "Unknown plant")(await $fetch("/api/stock/rose"))
expr | StockButton is a Client Component and nothing shows before a check | $isClient("components/StockButton.jsx") && (await $visit("/plants/pilea"), !!$("button.check-stock") && !$(".stock"))
expr | Checking the Monstera shows In stock: 5 | (await $visit("/plants/monstera"), await $click("button.check-stock"), await $wait(30), $text(".stock") === "In stock: 5")
expr | Checking the Snake Plant shows Sold out | (await $visit("/plants/snake-plant"), await $click("button.check-stock"), await $wait(30), $text(".stock") === "Sold out")
