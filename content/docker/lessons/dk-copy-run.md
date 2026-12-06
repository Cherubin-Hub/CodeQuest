---
title: Installing Dependencies With COPY and RUN
kind: theory_practice
xp: 10
---
=== theory
Use `RUN` to execute commands at **image build time** (like installing packages or creating directories) and `EXPOSE` to document which network port the containerized server listens on:
- `RUN npm install --omit=dev` runs during `docker build` and snapshots the installed dependencies into an image layer.
- `EXPOSE 3000` records port `3000` in image metadata.

Notice that any file passed to `COPY` must exist in the build context (`package.json`, `server.js`).
=== task
Update `Dockerfile` to install dependencies and copy the server:
1. Use `FROM node:20-alpine` and `WORKDIR /usr/src/app`.
2. Copy `package.json` into `.` and run `RUN npm install --omit=dev`.
3. Copy `server.js` into `.`.
4. Document port `3000` with `EXPOSE 3000`.
5. Start the server with `CMD ["node", "server.js"]`.
=== hint
Put `COPY package.json .` and `RUN npm install --omit=dev` before `COPY server.js .`, then add `EXPOSE 3000` and `CMD ["node", "server.js"]`.
=== setup
==> package.json <==
{"name":"api","version":"1.0.0"}
==> server.js <==
console.log("Listening on 3000");
=== starter
FROM node:20-alpine
WORKDIR /usr/src/app
# Copy package.json, run npm install --omit=dev, copy server.js, EXPOSE 3000, and set CMD
=== solution
FROM node:20-alpine
WORKDIR /usr/src/app
COPY package.json .
RUN npm install --omit=dev
COPY server.js .
EXPOSE 3000
CMD ["node", "server.js"]
=== tests
expr | Sets WORKDIR to /usr/src/app | $image()?.workdir === "/usr/src/app"
expr | Copies both package.json and server.js | $image()?.copiedFiles.includes("package.json") && $image()?.copiedFiles.includes("server.js")
expr | Runs npm install --omit=dev | $image()?.runs.some(r => r.includes("npm install --omit=dev"))
expr | Exposes port 3000 | $image()?.expose.includes("3000")
expr | Uses exec-form CMD ["node", "server.js"] | $image()?.cmd?.form === "exec" && $image()?.cmd?.value.join(" ") === "node server.js"
