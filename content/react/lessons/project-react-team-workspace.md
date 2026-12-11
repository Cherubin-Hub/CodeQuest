---
title: Final Project: Team Workspace and Independent Delivery
kind: project
xp: 120
gems: 30
---
=== theory
Deliver a workspace that remains coherent during asynchronous reads and writes. Optimistic updates require ownership: each mutation has an id and a token, and settlement applies only to its matching pending operation. A rejected mutation restores only its own prior value. This prevents a response for one task from overwriting a concurrent change to another. Keep the reducer pure and validate data at the repository boundary.

The lab is the first acceptance stage. Complete the independent real-application delivery review below after it: real routing, API and authorization boundaries, tests, keyboard review, server/hydration checks when applicable, documentation, deployment and rollback evidence.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
## Independent application delivery

After the Team Workspace lab, build and deliver a separate application in a real repository. Another developer must be able to reproduce the following from its README and evidence:

1. **Reproducible setup.** Use a documented current React build tool or framework, a pinned/locked dependency set, development/build/start scripts, an environment example containing public placeholders and clear prerequisites. Explain where secrets live. Install and run from a fresh checkout.
2. **Working feature.** Provide real create, read, edit and delete flows against an API or documented persistence adapter. Include controlled forms, validation, loading, empty and error states, retry, stable record identities and a deliberate policy for stale requests and optimistic failures.
3. **Real routing.** Use a supported router or framework router. Demonstrate direct nested URLs, refresh, back/forward, search parameters, unknown routes, navigation focus and meaningful page titles. Explain which state belongs in the URL, component tree or data cache.
4. **Trusted boundaries.** Authenticate and authorize mutations on the server, including attempts using another account's record id. Validate inbound data, project public props and prevent private credentials or raw user content from entering client bundles and diagnostics. Hiding a button does not satisfy this requirement.
5. **Server/client rendering.** In an appropriate framework example, keep interactive state in a client boundary and trusted reads in server code. Demonstrate matching initial server/client output and no hydration warnings. Explain SSR versus Server Components, serializable public data, Server Function validation, cache scope and request isolation. The in-browser lab cannot certify this work.
6. **Testing and debugging.** Run domain unit tests, component interaction tests with a standard React testing library, and real-browser end-to-end tests. Include an out-of-order response, a rejected mutation with rollback, duplicate clicks, cleanup/remount, a validation failure and an empty response. Show a minimal reproduction and regression test for one defect you repaired. Treat Strict Mode and hook/dependency lint findings as feedback to resolve.
7. **Accessibility.** Review semantic headings and controls, labels/descriptions, validation messages, keyboard-only forms, tabs, navigation and any modal. For a modal, demonstrate accessible naming, focus containment, Escape, inert background and restored focus. Check contrast and a screen-reader flow in a real browser. This curriculum's portal notice is nonmodal and supplies none of those modal guarantees.
8. **Performance.** Capture a representative interaction with React/browser profiling tools. Identify the work or network bottleneck, apply one justified change and compare evidence. Explain whether state placement, code splitting, data caching, virtualization or memoization is appropriate. If React Compiler is configured, explain what it does and what correctness responsibilities remain.
9. **Types and maintenance.** Apply the TypeScript journey to type at least one reusable component and an asynchronous result with explicit success/error variants. Keep runtime validation at untrusted boundaries. Document component contracts, hook cleanup, cache invalidation and deliberate tradeoffs; add CI commands for types, lint, meaningful tests and production build.
10. **Release and rollback.** Deploy a production build, verify routes and real data operations, collect smoke-test results, document an actionable rollback and confirm it against a preview or prior artifact. Provide the commit, deployment URL and test/build evidence. Use remaining failures to plan further practice.

Passing the editor tests is the first stage. The application, failure demonstrations and independent review establish whether the learner can deliver these skills outside a controlled exercise.

=== task
Build h1 Team Workspace. App accepts load() and save(id,done), with defaults loading a/Plan false and b/Build false and saving the supplied done. Load on mount with cleanup; show #status Loading, Ready or Could not load, and #reload Reload / Retry. Validate rows: unique nonempty string id, nonempty string title, boolean done. On success show labeled #search, filters #all/#active/#done, #summary X of Y done, #empty No matching tasks and li[data-id] with .title and .toggle. A toggle optimistically flips done, changes its text to Undo or Complete, and is disabled for that task while pending. save must return a boolean; success confirms it, failure rolls back that task and shows #error Could not save. Other tasks may save concurrently without lost updates. Disable Reload while any mutation is pending. Use a pure workspaceReducer with load-start/load-success/load-error/begin/resolve/reject actions and matching mutation tokens; stale resolve/reject actions are no-ops. begin carries id,token; resolve carries id,token,done. Ignore late load results after cleanup. Keep filtering and totals derived from the complete list.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return <h1>Team Workspace</h1>;
}
=== solution
import React, { useState, useEffect, useRef, useReducer } from "react";
const defaultLoad = () =>
  Promise.resolve([
    { id: "a", title: "Plan", done: false },
    { id: "b", title: "Build", done: false },
  ]);
const defaultSave = (id, done) => Promise.resolve(done);
const initialWorkspace = {
  status: "Loading",
  tasks: [],
  pending: {},
  error: "",
};
function workspaceReducer(state, action) {
  switch (action.type) {
    case "load-start":
      return { ...state, status: "Loading", error: "" };
    case "load-success":
      return { status: "Ready", tasks: action.tasks, pending: {}, error: "" };
    case "load-error":
      return { ...state, status: "Could not load", tasks: [] };
    case "begin": {
      const task = state.tasks.find((t) => t.id === action.id);
      if (!task || Object.hasOwn(state.pending, action.id)) return state;
      return {
        ...state,
        error: "",
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, done: !t.done } : t,
        ),
        pending: {
          ...state.pending,
          [action.id]: { token: action.token, before: task.done },
        },
      };
    }
    case "resolve":
    case "reject": {
      const entry = Object.hasOwn(state.pending, action.id) ? state.pending[action.id] : undefined;
      if (!entry || entry.token !== action.token) return state;
      const pending = { ...state.pending };
      delete pending[action.id];
      return {
        ...state,
        pending,
        error: action.type === "reject" ? "Could not save" : state.error,
        tasks: state.tasks.map((t) =>
          t.id === action.id
            ? {
                ...t,
                done: action.type === "reject" ? entry.before : action.done,
              }
            : t,
        ),
      };
    }
    default:
      return state;
  }
}
function validTasks(rows) {
  return (
    Array.isArray(rows) &&
    rows.every(
      (t) =>
        t &&
        typeof t.id === "string" &&
        t.id.trim() &&
        typeof t.title === "string" &&
        t.title.trim() &&
        typeof t.done === "boolean",
    ) &&
    new Set(rows.map((t) => t.id)).size === rows.length
  );
}
function App({ load = defaultLoad, save = defaultSave }) {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspace);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const nextToken = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    dispatch({ type: "load-start" });
    Promise.resolve()
      .then(() => load())
      .then((tasks) => {
        if (!validTasks(tasks)) throw new Error("invalid");
        if (active) dispatch({ type: "load-success", tasks });
      })
      .catch(() => {
        if (active) dispatch({ type: "load-error" });
      });
    return () => {
      active = false;
    };
  }, [load, attempt]);
  async function toggle(task) {
    if (Object.hasOwn(state.pending, task.id)) return;
    const token = ++nextToken.current;
    dispatch({ type: "begin", id: task.id, token });
    try {
      const done = await save(task.id, !task.done);
      if (typeof done !== "boolean") throw new Error("invalid result");
      if (mounted.current)
        dispatch({ type: "resolve", id: task.id, token, done });
    } catch {
      if (mounted.current) dispatch({ type: "reject", id: task.id, token });
    }
  }
  const visible = state.tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "all" || (filter === "done" ? t.done : !t.done)),
  );
  return (
    <>
      <h1>Team Workspace</h1>
      <p id="status" role="status">
        {state.status}
      </p>
      <button
        id="reload"
        disabled={Object.keys(state.pending).length > 0}
        onClick={() => setAttempt((n) => n + 1)}
      >
        Reload / Retry
      </button>
      {state.error && (
        <p id="error" role="alert">
          {state.error}
        </p>
      )}
      {state.status === "Ready" && (
        <>
          <label htmlFor="search">Search tasks</label>
          <input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {["all", "active", "done"].map((f) => (
            <button
              id={f}
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
          <p id="summary">
            {state.tasks.filter((t) => t.done).length} of {state.tasks.length}{" "}
            done
          </p>
          {!visible.length && <p id="empty">No matching tasks</p>}
          <ul>
            {visible.map((task) => (
              <li key={task.id} data-id={task.id}>
                <span className="title">{task.title}</span>
                <button
                  className="toggle"
                  disabled={Object.hasOwn(state.pending, task.id)}
                  onClick={() => toggle(task)}
                >
                  {task.done ? "Undo" : "Complete"}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
=== tests
expr | Loads, searches and derives global totals | text("h1")==="Team Workspace" && text("#status")==="Ready" && text("#summary")==="0 of 2 done" && (await type("#search","bui"),$$("li").length===1 && text(".title")==="Build")
expr | Confirms a mutation and filters its result | (await click("li[data-id=a] .toggle"),text("#summary")==="1 of 2 done") && (await click("#done"),$$("li").length===1 && text(".title")==="Plan") && (await click("#active"),text(".title")==="Build")
expr | Failure rolls back an optimistic change | await (async()=>{let reject;await render(App,{save:()=>new Promise((yes,no)=>{reject=no;})});await click("li[data-id=a] .toggle");const pending=text("#summary")==="1 of 2 done" && $("li[data-id=a] .toggle").disabled && $("#reload").disabled;reject(new Error("offline"));await wait(40);return pending && text("#summary")==="0 of 2 done" && text("#error")==="Could not save" && !$("#reload").disabled;})()
expr | Concurrent task writes settle independently | await (async()=>{const requests={};await render(App,{save:(id,done)=>new Promise((resolve,reject)=>{requests[id]={resolve,reject,done};})});await click("li[data-id=a] .toggle");await click("li[data-id=b] .toggle");requests.b.resolve(true);await wait(30);requests.a.reject(new Error("offline"));await wait(30);return text("#summary")==="1 of 2 done" && text("li[data-id=a] .toggle")==="Complete" && text("li[data-id=b] .toggle")==="Undo";})()
expr | Malformed data does not enter the workspace | (await render(App,{load:()=>Promise.resolve([{id:"x",title:"Bad",done:"yes"}])}),text("#status")==="Could not load")
expr | Failed loads can retry | await (async()=>{let calls=0;await render(App,{load:()=>++calls===1?Promise.reject(new Error("offline")):Promise.resolve([])});const failed=text("#status")==="Could not load";await click("#reload");return failed && text("#status")==="Ready" && text("#empty")==="No matching tasks";})()
expr | Stale settlements cannot alter pending ownership | (()=>{const start={status:"Ready",tasks:[{id:"a",title:"A",done:false}],pending:{},error:""};const next=workspaceReducer(start,{type:"begin",id:"a",token:2});const stale=workspaceReducer(next,{type:"resolve",id:"a",token:1,done:false});const failed=workspaceReducer(next,{type:"reject",id:"a",token:2});return stale===next && start.tasks[0].done===false && next.tasks[0].done===true && failed.tasks[0].done===false && !failed.pending.a;})()

expr | Arbitrary valid record ids do not inherit dictionary flags | (await render(App,{load:()=>Promise.resolve([{id:"__proto__",title:"Edge",done:false}]),save:(id,done)=>Promise.resolve(done)}), !$(".toggle").disabled && (await click(".toggle"),text("#summary")==="1 of 1 done"))
