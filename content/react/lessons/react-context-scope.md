---
title: Providers Define Scope
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Nested providers override a value only for their own descendants. A context is not a global variable: separate subtrees can use different values simultaneously. Put a provider at the smallest shared owner that needs it.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Create CurrencyContext default USD and Price({id}) displaying its context in a p with that id. App wraps #outer and a nested provider around #inner: outer must read EUR and inner JPY. Price alone must read USD.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { createContext } from "react";
const CurrencyContext = createContext("USD");
function Price({ id }) {
  return <p id={id}>USD</p>;
}
function App() {
  return (
    <>
      <Price id="outer" />
      <Price id="inner" />
    </>
  );
}
=== solution
import React, { createContext, useContext } from "react";
const CurrencyContext = createContext("USD");
function Price({ id }) {
  return <p id={id}>{useContext(CurrencyContext)}</p>;
}
function App() {
  return (
    <CurrencyContext.Provider value="EUR">
      <Price id="outer" />
      <CurrencyContext.Provider value="JPY">
        <Price id="inner" />
      </CurrencyContext.Provider>
    </CurrencyContext.Provider>
  );
}
=== tests
expr | Nested providers scope values | text("#outer")==="EUR" && text("#inner")==="JPY"
expr | Default remains independent | (await render(Price,{id:"price"}),text("#price")==="USD")
