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
=== quiz
? Where does a linter like ESLint belong in `package.json`?
+ `devDependencies`
- `dependencies`
- `scripts`
> Tools used only while developing belong in `devDependencies`. Code needed at runtime goes in `dependencies`.

? What does `"type": "module"` do?
- It marks the package as a library
- It allows `require` in `.js` files
+ `.js` files are treated as ES modules using `import`/`export`
> Without it, Node treats `.js` files as CommonJS.

? What does a lockfile like `package-lock.json` record?
- The commands teammates should run
- The project's license
+ The exact resolved versions of every installed package
> Recording resolved versions makes installs repeatable across machines and CI.

? What does `"private": true` do?
- Hides the source code
- Encrypts the manifest
+ Prevents the package from being published to the registry by accident
> It's a safety switch for applications that are not meant to be published.

? Which command runs `scripts.start`?
- `node start`
+ `npm start`
- `npm install start`
> `npm start` (or `npm run start`) runs the script named `start`.
