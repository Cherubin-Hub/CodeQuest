---
title: Compound Tabs with Keyboard Navigation
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Compound components can share state through context while exposing an understandable public API. Tabs also require keyboard and accessibility behavior: tablist, selected tab, tabpanel, associated ids and a roving tabIndex. This exercise uses automatic activation for two immediately available panels; asynchronous panels may need manual activation.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Build App with two tabs Overview and Activity, IDs tab-0/tab-1, inside role=tablist. Selected tab has aria-selected=true and tabIndex=0; other is -1. Each controls panel-0/panel-1; render only the active role=tabpanel with aria-labelledby. Clicking selects. ArrowRight/ArrowLeft wrap and Home/End select first/last, moving focus. Use context to share active index between Tabs and Tab components.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return (
    <div role="tablist">
      <button role="tab">Overview</button>
      <button role="tab">Activity</button>
    </div>
  );
}
=== solution
import React, { useState, createContext, useContext } from "react";
const TabsContext = createContext(null);
function Tabs({ children }) {
  const [active, setActive] = useState(0);
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      {children}
    </TabsContext.Provider>
  );
}
function Tab({ index, children }) {
  const { active, setActive } = useContext(TabsContext);
  function key(e) {
    let next;
    if (e.key === "ArrowRight") next = (index + 1) % 2;
    else if (e.key === "ArrowLeft") next = (index + 1) % 2;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    else return;
    e.preventDefault();
    setActive(next);
    document.getElementById("tab-" + next).focus();
  }
  return (
    <button
      id={"tab-" + index}
      role="tab"
      aria-selected={active === index}
      aria-controls={"panel-" + index}
      tabIndex={active === index ? 0 : -1}
      onClick={() => setActive(index)}
      onKeyDown={key}
    >
      {children}
    </button>
  );
}
function Panels() {
  const { active } = useContext(TabsContext);
  return (
    <section
      id={"panel-" + active}
      role="tabpanel"
      aria-labelledby={"tab-" + active}
    >
      {active === 0 ? "Overview content" : "Activity content"}
    </section>
  );
}
function App() {
  return (
    <Tabs>
      <div role="tablist" aria-label="Project views">
        <Tab index={0}>Overview</Tab>
        <Tab index={1}>Activity</Tab>
      </div>
      <Panels />
    </Tabs>
  );
}
=== tests
expr | Click selects the matching panel | $("#tab-0").getAttribute("aria-selected")==="true" && (await click("#tab-1"),text("[role=tabpanel]")==="Activity content" && $("#panel-1").getAttribute("aria-labelledby")==="tab-1" && $("#tab-0").tabIndex===-1)
expr | Arrow and Home update selection and focus | await (async()=>{$("#tab-0").dispatchEvent(new window.KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true,cancelable:true}));await wait(30);const right=root.ownerDocument.activeElement===$("#tab-1") && $("#tab-1").getAttribute("aria-selected")==="true";$("#tab-1").dispatchEvent(new window.KeyboardEvent("keydown",{key:"Home",bubbles:true,cancelable:true}));await wait(30);return right && root.ownerDocument.activeElement===$("#tab-0") && text("[role=tabpanel]")==="Overview content";})()
