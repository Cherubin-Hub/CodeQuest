---
title: Final: Hero Wizard
kind: mastery
xp: 40
gems: 10
---
=== theory
Every adventure starts with creating a hero! Your last challenge is a **multi-step form**: one screen at a time, with Next and Back buttons and a summary at the end.

Keep a `step` number in state and use conditional rendering to decide which screen to show. The answers live in state in `App` too, so nothing is lost when the player goes back a step. You've got every tool you need. Go forge that hero!
=== task
Build a 3-step wizard in `App`:

1. An `<h2>` always shows `Step <n> of 3`.
2. **Step 1:** a controlled `<input id="name" />` for the hero's name.
3. **Step 2:** a controlled `<select id="class">` with the options `Warrior`, `Mage` and `Rogue` (value = text). It starts on `Warrior`.
4. **Step 3:** `<p className="summary">Ready, <name> the <class>!</p>` (e.g. `Ready, Lyra the Mage!`) and a `<button id="restart">` with text `Start over` that goes back to step 1 and resets the name to `""` and the class to `Warrior`.
5. A `<button id="back">` (`Back`) goes one step back. It is **not rendered** on step 1.
6. A `<button id="next">` (`Next`) goes one step forward. It is **not rendered** on step 3, and it is `disabled` on step 1 while the name is blank (after `trim()`).

Answers must be kept when going back and forth.
=== hint
Render each screen with `{step === 1 && (...)}`, and give the Next button `disabled={step === 1 && name.trim() === ""}`.
=== starter
import { useState } from "react";

function App() {
  // ...
  return (
    <div>
      <h2>Step 1 of 3</h2>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [heroClass, setHeroClass] = useState("Warrior");

  function restart() {
    setStep(1);
    setName("");
    setHeroClass("Warrior");
  }

  return (
    <div>
      <h2>Step {step} of 3</h2>

      {step === 1 && (
        <input
          id="name"
          placeholder="Hero name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      )}

      {step === 2 && (
        <select id="class" value={heroClass} onChange={(e) => setHeroClass(e.target.value)}>
          <option value="Warrior">Warrior</option>
          <option value="Mage">Mage</option>
          <option value="Rogue">Rogue</option>
        </select>
      )}

      {step === 3 && (
        <>
          <p className="summary">
            Ready, {name} the {heroClass}!
          </p>
          <button id="restart" onClick={restart}>Start over</button>
        </>
      )}

      <div>
        {step > 1 && (
          <button id="back" onClick={() => setStep(step - 1)}>Back</button>
        )}
        {step < 3 && (
          <button
            id="next"
            disabled={step === 1 && name.trim() === ""}
            onClick={() => setStep(step + 1)}
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
=== tests
expr | Starts on step 1 with Next disabled | text("h2") === "Step 1 of 3" && $("#back") === null && $("#next").disabled === true && $("#name") !== null
expr | Next goes to the class step | (await type("#name", "Orin"), $("#next").disabled === false && (await click("#next"), text("h2") === "Step 2 of 3" && $("#class").value === "Warrior" && $("#back") !== null && $("#name") === null))
expr | Summary shows the chosen hero | (await type("#name", "Lyra"), await click("#next"), await type("#class", "Mage"), await click("#next"), text("h2") === "Step 3 of 3" && text(".summary") === "Ready, Lyra the Mage!" && $("#next") === null)
expr | Back keeps the answers | (await type("#name", "Bo"), await click("#next"), await type("#class", "Rogue"), await click("#back"), $("#name").value === "Bo") && (await click("#next"), $("#class").value === "Rogue")
expr | Start over resets everything | (await type("#name", "Zed"), await click("#next"), await type("#class", "Mage"), await click("#next"), await click("#restart"), text("h2") === "Step 1 of 3" && $("#name").value === "" && $("#next").disabled === true) && (await type("#name", "Ivy"), await click("#next"), $("#class").value === "Warrior")
