---
title: Configuration with .env
kind: theory_practice
---
=== theory
Port numbers, file paths and secret keys change between your laptop and a real server, so they should not be hard-coded. The convention is a **`.env`** file of `NAME=value` lines that is kept out of version control:

```bash
PORT=8080
GREENHOUSE=North Wing
```

Node can read it by itself: `process.loadEnvFile()` loads `.env` from the working folder into `process.env`. Every value arrives as a **string**, and a missing variable is `undefined`, so a small **config module** converts types and supplies fallbacks in one place:

```js
// config.js
process.loadEnvFile();

export const config = {
  port: Number(process.env.PORT) || 3000,
  greenhouse: process.env.GREENHOUSE ?? "Main",
};
```

The rest of the app imports `config` and never touches `process.env` directly. Real deployments usually set the variables on the server instead of in a file, and the code works the same either way.
=== task
The weather station reads its settings from `.env` (already in the folder).

1. In `config.js`, call `process.loadEnvFile()` and export `config` with:
   - `port`: `Number(process.env.PORT)`, falling back to `3000`
   - `station`: `process.env.STATION_NAME`, falling back to `"Unnamed station"`
   - `units`: `process.env.UNITS`, falling back to `"celsius"`
2. In `index.js`, `GET /info` responds with JSON `{ "station": ..., "units": ... }` from `config`.
3. Listen on `config.port` and log `Weather station listening on port <port>`.
=== hint
`.env` has no `UNITS` line, so `process.env.UNITS ?? "celsius"` gives the fallback.
=== setup
==> .env <==
PORT=4000
STATION_NAME=Ridge Top
=== starter
==> index.js <==
import express from "express";

const app = express();

app.get("/info", (req, res) => {
  res.json({ station: "Unnamed station", units: "celsius" });
});

app.listen(3000, () => {
  console.log("Weather station listening on port 3000");
});

==> config.js <==
// Load .env and export the config object
=== solution
==> index.js <==
import express from "express";
import { config } from "./config.js";

const app = express();

app.get("/info", (req, res) => {
  res.json({ station: config.station, units: config.units });
});

app.listen(config.port, () => {
  console.log(`Weather station listening on port ${config.port}`);
});

==> config.js <==
process.loadEnvFile();

export const config = {
  port: Number(process.env.PORT) || 3000,
  station: process.env.STATION_NAME ?? "Unnamed station",
  units: process.env.UNITS ?? "celsius",
};
=== tests
output | The server logs the port from .env | Weather station listening on port 4000
expr | config.port is the number 4000 | $exports("config.js").config.port === 4000
expr | GET /info on port 4000 uses STATION_NAME and the units fallback | (async () => { const d = (await $req("GET", "/info", { port: 4000 })).json(); return d.station === "Ridge Top" && d.units === "celsius"; })()
code | You used process.loadEnvFile() | /process\.loadEnvFile\(/
