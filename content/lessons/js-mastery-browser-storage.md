---
title: Saved Reading List
kind: mastery
---
=== theory
📚 **Book club!** Your reading list should survive a page refresh. Load it carefully from storage, and when saving fails, keep the list in memory and tell the caller instead of losing the user's work.
=== task
The list is stored as JSON under the key `books`.

Write `loadBooks(storage)`:

- Return the stored array when it is an array whose every entry is a nonempty string.
- Return `[]` when the key is missing, the text is not valid JSON, or the data has the wrong shape.

Write `addBook(storage, books, title)`:

- Trim `title`. If it is blank, throw an `Error` without saving anything.
- Build a **new** array with the trimmed title at the end (do not change `books`).
- Try to save it under `books`. Return `{ books: newArray, saved }`, where `saved` is `false` if saving throws and `true` otherwise.
=== hint
Wrap `JSON.parse` in `try`/`catch` and check the shape with `Array.isArray` and `every`. Put `setItem` inside its own `try` so a failure only changes `saved`.
=== starter
function loadBooks(storage) {
  // Your code here
}

function addBook(storage, books, title) {
  // Your code here
}
=== setup
{"runtime":"browser","html":""}
=== solution
function loadBooks(storage) {
    try {
        const value = JSON.parse(storage.getItem("books"));
        return Array.isArray(value) && value.every(b => typeof b === "string" && b.trim() !== "") ? value : [];
    }
    catch {
        return [];
    }
}

function addBook(storage, books, title) {
    const clean = title.trim();
    if (!clean)
        throw new Error("Title is required");
    const next = [...books, clean];
    let saved;
    try {
        storage.setItem("books", JSON.stringify(next));
        saved = true;
    }
    catch {
        saved = false;
    }
    return { books: next, saved };
}
=== tests
expr | Saves and reloads the list | (()=>{localStorage.clear();const r=addBook(localStorage,[]," Dune ");const r2=addBook(localStorage,r.books,"Emma");return r.saved&&r2.saved&&loadBooks(localStorage).join("|")==="Dune|Emma";})()
expr | Does not mutate the given array | (()=>{const a=["A"];const r=addBook(localStorage,a,"B");return a.length===1&&r.books!==a&&r.books.join()==="A,B";})()
expr | Missing or malformed data loads as empty | (()=>{localStorage.clear();if(loadBooks(localStorage).length!==0)return false;localStorage.setItem("books","[oops");return Array.isArray(loadBooks(localStorage))&&loadBooks(localStorage).length===0;})()
expr | Wrong-shaped data loads as empty | ["null","{\"books\":[]}","[1,\"A\"]","[\"\"]","\"Dune\""].every(t=>{localStorage.setItem("books",t);const r=loadBooks(localStorage);return Array.isArray(r)&&r.length===0;})
expr | Keeps the list when saving fails | (()=>{const r=addBook({setItem(){throw new Error("full");}},["A"],"B");return r.saved===false&&r.books.join()==="A,B";})()
expr | Rejects a blank title without saving | (()=>{localStorage.clear();try{addBook(localStorage,[],"   ");return false;}catch(e){return e instanceof Error&&localStorage.getItem("books")===null;}})()
