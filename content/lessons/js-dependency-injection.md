---
title: Test a Side Effect through an Injected Boundary
kind: theory_practice
---
=== theory
Dependency injection means passing a collaborator rather than hard-coding it. A function that receives sendEmail can be tested without sending mail. Test doubles should implement the promised interface and record calls; they should not require network timing. Keep tests focused on observable behavior, including whether invalid input prevented side effects.
=== task
Write notifyUser(user,send). Reject with Error before calling send when user.email is absent or not a nonempty string. Otherwise await send({to:user.email,message:"Welcome"}) and return its result. Do not actually send messages; send is injected.
=== hint
Validate first, then await the provided collaborator.
=== starter
async function notifyUser(user,send){}
=== solution
async function notifyUser(user, send) {
    if (!user || typeof user.email !== "string" || !user.email.trim())
        throw new Error("Missing email");
    return await send({ to: user.email, message: "Welcome" });
}
=== tests
expr | Calls the boundary with an explicit payload | await(async()=>{let got;const result=await notifyUser({email:"a@example.test"},async value=>{got=value;return "queued";});return result==="queued"&&got.to==="a@example.test"&&got.message==="Welcome";})()
expr | Rejects before side effects | await(async()=>{let calls=0;try{await notifyUser({},()=>calls++);return false;}catch{return calls===0;}})()
