---
title: Mastery Challenge
kind: mastery
---
=== theory
Supplies are running low on Orbit Station 7, and the crew needs a way to request more. Time to combine everything from this chapter: a `"use server"` actions file, `FormData` validation, `revalidatePath` to refresh the list, and `useActionState` for friendly feedback. You've got this, commander!
=== task
Build the supply request board:

1. **`app/actions.js`** (`"use server"`): export `requestSupply(prevState, formData)`.
   - Read `item` (trimmed) and `quantity` (convert with `Number`).
   - If `item` is empty, return `{ error: "Name the item you need.", message: "" }`.
   - If `quantity` is not a whole number from 1 to 10, return `{ error: "Quantity must be between 1 and 10.", message: "" }` (`Number.isInteger` helps).
   - Otherwise `await addRequest(item, quantity)` from `@/lib/supplies`, call `revalidatePath("/")` and return `{ error: "", message: "Requested QUANTITY x ITEM" }`, for example `Requested 3 x Oxygen canisters`.
2. **`components/SupplyForm.jsx`** (Client Component): use `useActionState(requestSupply, { error: "", message: "" })`. Inputs `name="item"` and `name="quantity"` (type `number`). Show `state.error` in `<p className="error">` and `state.message` in `<p className="success">`, each only when not empty. Disable the button while pending.
3. **`app/page.jsx`**: the heading `h2` reads `Requests (N)` where N is the number of requests, and each request is an `li` with the text `QUANTITY x ITEM`.
=== hint
In the page, `const requests = await getRequests();` then `<h2>Requests ({requests.length})</h2>`. In the form, `{state.error && <p className="error">{state.error}</p>}`.
=== setup
==> lib/supplies.js <==
const requests = [
  { id: 1, item: "Water filters", quantity: 4 },
  { id: 2, item: "Freeze-dried pizza", quantity: 10 },
];

export async function getRequests() {
  return requests;
}

export async function addRequest(item, quantity) {
  requests.push({ id: requests.length + 1, item, quantity });
}
=== starter
==> app/actions.js <==
"use server";

// Export requestSupply(prevState, formData) here

==> components/SupplyForm.jsx <==
"use client";

export default function SupplyForm() {
  return (
    <form>
      <input name="item" placeholder="Item" />
      <input name="quantity" type="number" placeholder="Quantity" />
      <button type="submit">Request</button>
    </form>
  );
}

==> app/page.jsx <==
import SupplyForm from "@/components/SupplyForm";

export default async function Home() {
  return (
    <main>
      <h1>Orbit Station 7 Supplies</h1>
      <SupplyForm />
      {/* Show the heading and the list of requests here */}
    </main>
  );
}
=== solution
==> app/actions.js <==
"use server";
import { revalidatePath } from "next/cache";
import { addRequest } from "@/lib/supplies";

export async function requestSupply(prevState, formData) {
  const item = String(formData.get("item") ?? "").trim();
  const quantity = Number(formData.get("quantity"));
  if (!item) {
    return { error: "Name the item you need.", message: "" };
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return { error: "Quantity must be between 1 and 10.", message: "" };
  }
  await addRequest(item, quantity);
  revalidatePath("/");
  return { error: "", message: `Requested ${quantity} x ${item}` };
}

==> components/SupplyForm.jsx <==
"use client";
import { useActionState } from "react";
import { requestSupply } from "@/app/actions";

export default function SupplyForm() {
  const [state, formAction, pending] = useActionState(requestSupply, { error: "", message: "" });
  return (
    <form action={formAction}>
      <input name="item" placeholder="Item" />
      <input name="quantity" type="number" placeholder="Quantity" />
      <button type="submit" disabled={pending}>Request</button>
      {state.error && <p className="error">{state.error}</p>}
      {state.message && <p className="success">{state.message}</p>}
    </form>
  );
}

==> app/page.jsx <==
import SupplyForm from "@/components/SupplyForm";
import { getRequests } from "@/lib/supplies";

export default async function Home() {
  const requests = await getRequests();
  return (
    <main>
      <h1>Orbit Station 7 Supplies</h1>
      <SupplyForm />
      <h2>Requests ({requests.length})</h2>
      <ul>
        {requests.map((request) => (
          <li key={request.id}>
            {request.quantity} x {request.item}
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | The page lists the existing requests | $text("h2") === "Requests (2)" && $$("li").length === 2 && $text("li") === "4 x Water filters"
expr | A valid request is added, counted and confirmed | (await $type("input[name=item]", " Oxygen canisters "), await $type("input[name=quantity]", "3"), await $submit("form"), $text("h2") === "Requests (3)" && $text("li:last-child") === "3 x Oxygen canisters" && $text("p.success") === "Requested 3 x Oxygen canisters" && !$("p.error"))
expr | A missing item shows an error and adds nothing | (await $type("input[name=quantity]", "2"), await $submit("form"), $text("p.error") === "Name the item you need." && $$("li").length === 2)
expr | A quantity over 10 is rejected | (await $type("input[name=item]", "Socks"), await $type("input[name=quantity]", "25"), await $submit("form"), $text("p.error") === "Quantity must be between 1 and 10." && $text("h2") === "Requests (2)")
expr | SupplyForm is a Client Component | $isClient("components/SupplyForm.jsx")
