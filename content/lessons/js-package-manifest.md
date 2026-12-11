---
title: Describe Repeatable Project Commands
kind: theory_practice
---
=== theory
package.json names a project and defines commands that teammates and CI can run consistently. Runtime dependencies belong in dependencies; tooling belongs in devDependencies. A lockfile records resolved versions for repeatable installation. This lab checks the manifest contract; it does not execute npm or download packages inside the learning sandbox.
=== task
Write createManifest(name) returning a private ESM package manifest with name, private:true, type:"module", and scripts test:"node --test", start:"node src/index.js". Do not include credentials or machine-specific paths.
=== hint
Return a plain JSON-compatible record with the explicit scripts.
=== starter
function createManifest(name){}
=== solution
function createManifest(name) {
    return { name, private: true, type: "module", scripts: { test: "node --test", start: "node src/index.js" } };
}
=== tests
expr | Defines portable ESM commands | (()=>{const p=createManifest("task-app");return p.name==="task-app"&&p.private===true&&p.type==="module"&&p.scripts.test==="node --test"&&p.scripts.start==="node src/index.js";})()
