---
title: Separate Domain Rules from JSX
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Pure domain functions make rules testable without mounting a UI. The component owns input and presentation; the function validates and calculates. Return an explicit result instead of throwing for expected user mistakes. Keep unexpected failures distinct from validation.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement quoteSeats(raw): accept a nonblank numeric string representing an integer from 1 to 10, return {ok:true,total:n*12}; otherwise return {ok:false,error:"Choose 1–10 seats"}. App #seats controls input; #quote displays total or error after #calculate.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function quoteSeats(raw) {
  return { ok: true, total: 0 };
}
function App() {
  const [seats, setSeats] = useState("");
  const [quote, setQuote] = useState("");
  return (
    <>
      <input
        id="seats"
        aria-label="Seats"
        value={seats}
        onChange={(e) => setSeats(e.target.value)}
      />
      <button
        id="calculate"
        onClick={() => {
          const r = quoteSeats(seats);
          setQuote(r.ok ? String(r.total) : r.error);
        }}
      >
        Calculate
      </button>
      <p id="quote">{quote}</p>
    </>
  );
}
=== solution
import React, { useState } from "react";
function quoteSeats(raw) {
  const n = Number(raw);
  return typeof raw === "string" &&
    raw.trim() &&
    Number.isInteger(n) &&
    n >= 1 &&
    n <= 10
    ? { ok: true, total: n * 12 }
    : { ok: false, error: "Choose 1–10 seats" };
}
function App() {
  const [seats, setSeats] = useState("");
  const [quote, setQuote] = useState("");
  return (
    <>
      <input
        id="seats"
        aria-label="Seats"
        value={seats}
        onChange={(e) => setSeats(e.target.value)}
      />
      <button
        id="calculate"
        onClick={() => {
          const r = quoteSeats(seats);
          setQuote(r.ok ? String(r.total) : r.error);
        }}
      >
        Calculate
      </button>
      <p id="quote">{quote}</p>
    </>
  );
}
=== tests
expr | Validates boundaries | quoteSeats("1").total===12 && quoteSeats("10").total===120 && [""," ","0","11","2.5","bad"].every(x=>quoteSeats(x).ok===false)
expr | Connects domain result to UI | (await type("#seats","3"),await click("#calculate"),text("#quote")==="36")
