---
title: Keep Sensitive Fields out of Logs
kind: theory_practice
---
=== theory
Debug logs can accidentally become a copy of user data and credentials. An allowlist is easier to reason about than trying to recognize every possible secret key. Structured event records should contain the minimum useful context. This helper does not make arbitrary logging safe; it establishes one narrow logging contract you can review and test.
=== task
Write auditEvent(input) returning only {event,userId,success}. event must be a string, userId a string or null, success a boolean. Throw Error for invalid allowed fields. Never copy password, token, email, or other extra fields.
=== hint
Construct a new record containing only the three approved fields.
=== starter
function auditEvent(input){}
=== solution
function auditEvent(input) {
    if (!input || typeof input.event !== "string" || (input.userId !== null && typeof input.userId !== "string") || typeof input.success !== "boolean")
        throw new Error("Invalid event");
    return { event: input.event, userId: input.userId, success: input.success };
}
=== tests
expr | Selects minimal audit context | JSON.stringify(auditEvent({event:"login",userId:"u1",success:false,password:"secret",token:"secret"}))==='{"event":"login","userId":"u1","success":false}'
expr | Validates field types | (()=>{try{auditEvent({event:"x",userId:1,success:"yes"});return false;}catch{return true;}})()
