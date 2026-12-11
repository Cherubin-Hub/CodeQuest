---
title: Derive Values Without an Effect
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A value calculated entirely from props and state can usually be calculated during render. Keeping both a collection and its total in state creates two sources of truth. An effect to synchronize them adds an avoidable render and can show a stale total. Effects are for synchronizing external systems.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Keep quantities in state, starting [2,3]. #total displays their sum. #add appends 4; #clear empties the list and displays 0. Calculate the total during render; do not use an effect or a separate total setter.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [quantities, setQuantities] = useState([2, 3]);
  const total = 0;
  return (
    <>
      <p id="total">{total}</p>
      <button id="add" onClick={() => setQuantities((q) => [...q, 4])}>
        Add
      </button>
      <button id="clear" onClick={() => setQuantities([])}>
        Clear
      </button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function App() {
  const [quantities, setQuantities] = useState([2, 3]);
  const total = quantities.reduce((sum, n) => sum + n, 0);
  return (
    <>
      <p id="total">{total}</p>
      <button id="add" onClick={() => setQuantities((q) => [...q, 4])}>
        Add
      </button>
      <button id="clear" onClick={() => setQuantities([])}>
        Clear
      </button>
    </>
  );
}
=== tests
expr | Always derives the current total | text("#total")==="5" && (await click("#add"),text("#total")==="9") && (await click("#clear"),text("#total")==="0")
nocode | No synchronization effect | /useEffect|setTotal/
