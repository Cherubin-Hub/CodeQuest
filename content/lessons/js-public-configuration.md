---
title: Separate Public Configuration from Secrets
kind: theory_practice
---
=== theory
Code shipped to a browser can be inspected. Putting a secret in a frontend environment variable, bundle, or localStorage does not keep it secret. Select only values intentionally public, validate them, and keep privileged operations behind an authenticated server boundary. This exercise models a build-time configuration filter rather than reading your real environment.
=== task
Write publicConfig(env) returning only {apiURL,mode}. API_URL must be an absolute https URL without embedded username/password credentials; MODE must be production or development. Throw Error otherwise. Never copy PRIVATE_TOKEN or any other field.
=== hint
Parse the URL, validate its protocol and mode, then construct an allowlisted output.
=== starter
function publicConfig(env){}
=== solution
function publicConfig(env) {
    const url = new URL(env.API_URL);
    if (url.protocol !== "https:" || url.username || url.password || !["production", "development"].includes(env.MODE))
        throw new Error("Invalid public configuration");
    return { apiURL: url.href, mode: env.MODE };
}
=== tests
expr | Rejects credentials embedded in public URLs | (() => { try { publicConfig({API_URL:"https://user:password@api.example.test",MODE:"production"}); return false; } catch { return true; } })()
expr | Exports only intentionally public values | (()=>{const c=publicConfig({API_URL:"https://api.example.test",MODE:"production",PRIVATE_TOKEN:"secret"});return c.apiURL==="https://api.example.test/"&&c.mode==="production"&&Object.keys(c).length===2;})()
expr | Rejects insecure or invalid configuration | (()=>{let n=0;for(const e of [{API_URL:"http://api.example.test",MODE:"production"},{API_URL:"https://api.example.test",MODE:"unknown"}])try{publicConfig(e);}catch{n++;}return n===2;})()
