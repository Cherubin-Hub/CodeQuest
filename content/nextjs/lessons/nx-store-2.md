---
title: Step 2: A Cart in a Cookie
kind: theory_practice
xp: 15
---
=== theory
Leafy Corner needs a cart. No database required: a cookie can hold the ids of the chosen plants as one comma-separated string, like `pilea,monstera`.

A Server Action adds to it: read the current cookie, split it into an array, push the new id, join it back and `set` it. Then `revalidatePath("/", "layout")` re-renders everything below the root layout, so the header updates too.

```js
const ids = current ? current.split(",") : [];
```

The root layout can be an async Server Component as well. It reads the same cookie and shows how many items the cart holds, on every page of the shop.
=== task
1. Create `app/actions.js` with `"use server"` and an action `addToCart(formData)`: read the `cart` cookie, turn it into an array of ids (empty when there's no cookie), push `formData.get("id")`, save it back as a comma-separated string in the `cart` cookie, then call `revalidatePath("/", "layout")`.
2. On the plant page, add a form with `action={addToCart}` containing `<input type="hidden" name="id" value={plant.id} />` and a button `Add to cart`.
3. Make `RootLayout` async, read the `cart` cookie and show `<span className="cart-count">Cart: {count}</span>` in the header, where `count` is the number of ids (`0` without a cookie).
=== hint
In the layout: `const cart = (await cookies()).get("cart")?.value;` then `const count = cart ? cart.split(",").length : 0;`.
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

export const metadata = {
  title: "Leafy Corner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Leafy Corner</Link>
          {/* Step 2: show the cart count here */}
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
      {/* Step 2: add-to-cart form */}
    </main>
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
=== tests
expr | The header starts with Cart: 0 | $text(".cart-count") === "Cart: 0"
expr | Adding a Pilea stores it in the cart cookie | (await $visit("/plants/pilea"), await $submit("form"), $cookie("cart") === "pilea")
expr | The header count updates to Cart: 1 | (await $visit("/plants/pilea"), await $submit("form"), $text(".cart-count") === "Cart: 1")
expr | Two plants give cart=pilea,monstera and Cart: 2 | (await $visit("/plants/pilea"), await $submit("form"), await $visit("/plants/monstera"), await $submit("form"), $cookie("cart") === "pilea,monstera" && $text(".cart-count") === "Cart: 2")
code | The action revalidates the layout | /revalidatePath\(\s*["']\/["']\s*,\s*["']layout["']\s*\)/
