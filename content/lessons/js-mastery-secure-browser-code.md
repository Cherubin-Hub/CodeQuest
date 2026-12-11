---
title: Safe Profile Card
kind: mastery
---
=== theory
🛡️ A community site renders profile cards from JSON that any user can edit. One payload tries to inject markup, sneak in a `javascript:` link, escalate its theme to an arbitrary class, and leak a session token into the logs. Render it safely and return a minimal audit record.
=== task
Write `renderProfile(root, profile, base)`. Replace everything inside `root` with one `article` containing:

- an `h2` with `profile.name` and a `p` with `profile.bio`, both as literal text;
- an `a` whose text is `Website` and whose `href` is the resolved URL, **only** when `profile.website` resolves (against `base`) to an `http:` or `https:` URL; otherwise no link at all;
- the class `card dark` when `profile.theme` is exactly `"dark"`, otherwise `card light`.

Return the audit record `{ event: "profile_rendered", userId, linkBlocked }`, where `userId` is `profile.id` when it is a string (otherwise `null`) and `linkBlocked` is `true` when a website was given but rejected. Never copy other fields such as `token`.

With the hostile profile in the starter, it prints:

```
<img src=x onerror=alert(1)>
card light
0
{"event":"profile_rendered","userId":"u7","linkBlocked":true}
```
=== hint
Build nodes with `document.createElement` and `textContent`. Parse links with `new URL(value, base)` inside try/catch and compare `url.protocol` against an allowlist.
=== starter
const profile = {
  id: "u7",
  name: "<img src=x onerror=alert(1)>",
  bio: "Hi! <b>bold</b>",
  website: "javascript:alert(document.cookie)",
  theme: "dark evil-overlay",
  token: "secret-session-token",
};

function renderProfile(root, profile, base) {
  // Your code here
}

const app = document.querySelector("#app");
const audit = renderProfile(app, profile, "https://community.example.test/u/7");
console.log(app.querySelector("h2")?.textContent);
console.log(app.querySelector("article")?.className);
console.log(app.querySelectorAll("a, img, b").length);
console.log(JSON.stringify(audit));
=== setup
{"runtime":"browser","html":"<div id=\"app\"><p>Loading…</p></div>"}
=== solution
const profile = {
  id: "u7",
  name: "<img src=x onerror=alert(1)>",
  bio: "Hi! <b>bold</b>",
  website: "javascript:alert(document.cookie)",
  theme: "dark evil-overlay",
  token: "secret-session-token",
};

function safeURL(value, base) {
  try {
    const url = new URL(value, base);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function renderProfile(root, profile, base) {
  const article = document.createElement("article");
  article.className = profile.theme === "dark" ? "card dark" : "card light";
  const name = document.createElement("h2");
  name.textContent = profile.name;
  const bio = document.createElement("p");
  bio.textContent = profile.bio;
  article.append(name, bio);

  let linkBlocked = false;
  if (profile.website !== undefined) {
    const href = typeof profile.website === "string" ? safeURL(profile.website, base) : null;
    if (href) {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = "Website";
      article.append(link);
    } else {
      linkBlocked = true;
    }
  }
  root.replaceChildren(article);
  return { event: "profile_rendered", userId: typeof profile.id === "string" ? profile.id : null, linkBlocked };
}

const app = document.querySelector("#app");
const audit = renderProfile(app, profile, "https://community.example.test/u/7");
console.log(app.querySelector("h2")?.textContent);
console.log(app.querySelector("article")?.className);
console.log(app.querySelectorAll("a, img, b").length);
console.log(JSON.stringify(audit));
=== tests
output | Renders the hostile profile safely | <img src=x onerror=alert(1)>\ncard light\n0\n{"event":"profile_rendered","userId":"u7","linkBlocked":true}
nocode | Never parses profile data as HTML | /innerHTML|outerHTML|insertAdjacentHTML/
expr | Replaces content with literal text | (()=>{const r=document.createElement("div");r.innerHTML="<span>old</span>";renderProfile(r,{name:"<i>N</i>",bio:"<script>x</script>"},"https://a.test/");return r.children.length===1&&r.querySelector("article h2").textContent==="<i>N</i>"&&r.querySelector("p").textContent==="<script>x</script>"&&!r.querySelector("span,i,script,a");})()
expr | Resolves safe links against the base | (()=>{const r=document.createElement("div");const a=renderProfile(r,{id:"u1",name:"A",bio:"",website:"/blog",theme:"dark"},"https://site.test/u/1");const link=r.querySelector("a");return link.href==="https://site.test/blog"&&link.textContent==="Website"&&r.querySelector("article").className==="card dark"&&a.linkBlocked===false;})()
expr | Blocks data and malformed links | ["data:text/html,x","http://[bad","vbscript:x"].every(w=>{const r=document.createElement("div");const a=renderProfile(r,{name:"A",bio:"",website:w},"https://site.test/");return !r.querySelector("a")&&a.linkBlocked===true;})
expr | Returns only the allowlisted audit fields | (()=>{const a=renderProfile(document.createElement("div"),{id:7,name:"A",bio:"",token:"t",password:"p"},"https://site.test/");return JSON.stringify(a)==='{"event":"profile_rendered","userId":null,"linkBlocked":false}';})()
