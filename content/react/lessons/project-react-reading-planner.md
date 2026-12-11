---
title: Final Project: Reading Planner
kind: project
xp: 120
gems: 30
---
=== theory
Build a small application from a behavior contract. Keep the book collection in a reducer, let a provider expose the collection and actions, and derive filters and counts. The form must work with keyboard submission and explain rejected input. Use a monotonic id source owned by App instead of assuming Date.now is unique for rapid inserts.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Build Reading Planner with h1; a labeled controlled #title input and form Add button; blank submission shows #error Enter a title. Add trimmed titles with unique stable ids, initially unread, then clear the input. BookRow({book,onToggle,onRemove}) renders li with .title, .toggle (Read/Unread) and .remove (Remove). Filters #all/#unread/#read show matching books. #summary always reads N of M read from the complete collection. #empty says No matching books whenever the filtered list is empty. Use useReducer and context for shared list/actions. Keep reducer pure. Test rapid adds, filtering, toggling and removal.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return <h1>Reading Planner</h1>;
}
=== solution
import React, {
  useState,
  useRef,
  useReducer,
  createContext,
  useContext,
} from "react";
const BooksContext = createContext(null);
function booksReducer(state, action) {
  if (action.type === "add")
    return [...state, { id: action.id, title: action.title, read: false }];
  if (action.type === "toggle")
    return state.map((b) => (b.id === action.id ? { ...b, read: !b.read } : b));
  if (action.type === "remove") return state.filter((b) => b.id !== action.id);
  return state;
}
function BookRow({ book, onToggle, onRemove }) {
  return (
    <li>
      <span className="title">{book.title}</span>
      <button className="toggle" onClick={onToggle}>
        {book.read ? "Unread" : "Read"}
      </button>
      <button className="remove" onClick={onRemove}>
        Remove
      </button>
    </li>
  );
}
function BookList({ filter }) {
  const { books, dispatch } = useContext(BooksContext);
  const visible = books.filter(
    (b) => filter === "all" || (filter === "read" ? b.read : !b.read),
  );
  return (
    <>
      {!visible.length && <p id="empty">No matching books</p>}
      <ul>
        {visible.map((book) => (
          <BookRow
            key={book.id}
            book={book}
            onToggle={() => dispatch({ type: "toggle", id: book.id })}
            onRemove={() => dispatch({ type: "remove", id: book.id })}
          />
        ))}
      </ul>
    </>
  );
}
function App() {
  const [books, dispatch] = useReducer(booksReducer, []);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const nextId = useRef(1);
  function add(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Enter a title");
      return;
    }
    dispatch({ type: "add", id: nextId.current++, title: title.trim() });
    setTitle("");
    setError("");
  }
  return (
    <BooksContext.Provider value={{ books, dispatch }}>
      <h1>Reading Planner</h1>
      <form onSubmit={add}>
        <label htmlFor="title">Book title</label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "error" : undefined}
        />
        <button>Add</button>
        {error && (
          <p id="error" role="alert">
            {error}
          </p>
        )}
      </form>
      <p id="summary">
        {books.filter((b) => b.read).length} of {books.length} read
      </p>
      {["all", "unread", "read"].map((f) => (
        <button
          key={f}
          id={f}
          aria-pressed={filter === f}
          onClick={() => setFilter(f)}
        >
          {f}
        </button>
      ))}
      <BookList filter={filter} />
    </BooksContext.Provider>
  );
}
=== tests
expr | Initial state and input label | text("h1")==="Reading Planner" && text("#summary")==="0 of 0 read" && text("#empty")==="No matching books" && $("label").htmlFor==="title"
expr | Validates and trims without navigating | (await type("#title","   "),await submit(),text("#error")==="Enter a title") && (await type("#title"," React Guide "),(await submit()).defaultPrevented && text("li .title")==="React Guide" && $("#title").value==="" && $("#error")===null)
expr | Rapid additions have separate identities | (await type("#title","One"),await submit(),await type("#title","Two"),await submit(),await click("li:first-child .toggle"),text("#summary")==="1 of 2 read" && text("li:nth-child(2) .toggle")==="Read")
expr | Filters preserve global summary | (await type("#title","One"),await submit(),await type("#title","Two"),await submit(),await click("li:first-child .toggle"),await click("#read"),$$("li").length===1 && text("li .title")==="One" && text("#summary")==="1 of 2 read") && (await click("#unread"),text("li .title")==="Two") && (await click("#all"),$$("li").length===2)
expr | Removing last result reveals empty message | (await type("#title","One"),await submit(),await click("li .remove"),text("#summary")==="0 of 0 read" && text("#empty")==="No matching books")
expr | BookRow honors its callback contract | await (async()=>{const calls=[];await render(BookRow,{book:{id:1,title:"Test",read:true},onToggle:()=>calls.push("toggle"),onRemove:()=>calls.push("remove")});await click(".toggle");await click(".remove");return text(".title")==="Test" && calls.join(",")==="toggle,remove";})()
code | Uses shared reducer state | /useReducer\([\s\S]*useContext\(|useContext\([\s\S]*useReducer\(/
