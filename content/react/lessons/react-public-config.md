---
title: Keep Client Configuration Public
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Any code or configuration sent to a browser can be inspected. Never include database passwords or private API keys in client props, bundles, or logs. Select an explicit public configuration shape at the server boundary rather than spreading the whole environment into a client component. This lab checks a projection; real secret handling belongs outside the client.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement publicConfig(config) returning only {appName,apiBase}, using defaults CodeQuest and /api when either is missing or not a string. Do not mutate input or forward other keys. App renders appName in h1 and apiBase in #api.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function publicConfig(config) {
  return config;
}
function App() {
  const config = publicConfig({ appName: "Quest", apiBase: "/v1" });
  return (
    <>
      <h1>{config.appName}</h1>
      <p id="api">{config.apiBase}</p>
    </>
  );
}
=== solution
import React from "react";
function publicConfig(config) {
  return {
    appName: typeof config?.appName === "string" ? config.appName : "CodeQuest",
    apiBase: typeof config?.apiBase === "string" ? config.apiBase : "/api",
  };
}
function App() {
  const config = publicConfig({ appName: "Quest", apiBase: "/v1" });
  return (
    <>
      <h1>{config.appName}</h1>
      <p id="api">{config.apiBase}</p>
    </>
  );
}
=== tests
expr | Projects only explicit public fields | (()=>{const source={appName:"A",apiBase:"/api",secret:"private"};const result=publicConfig(source);return Object.keys(result).sort().join(",")==="apiBase,appName" && source.secret==="private" && result!==source;})()
expr | Missing configuration has defaults | publicConfig(null).appName==="CodeQuest" && publicConfig({apiBase:42}).apiBase==="/api"
