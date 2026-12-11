---
title: Final Project: Dependency Workflow Engine
kind: project
---
=== theory
Build a workflow engine for a release pipeline: compile assets, test them, and publish only if prerequisites succeed. This Expert final project combines graph validation, topological planning, async execution, failure propagation, and result ownership. The engine runs jobs sequentially in a deterministic plan; bounded parallel execution is an optional extension after completing this contract. All work is injected, so you can test failures without external services.
=== task
Implement `planWorkflow(jobs)` and async `runWorkflow(jobs,execute)`.
1. Jobs are `{id,deps}` records with unique nonempty string IDs and arrays of dependency IDs. Reject duplicate IDs, unknown dependencies, invalid shapes, and cycles with Error. Duplicate dependency names count once. IDs are not trimmed.
2. planWorkflow returns IDs in topological order using a FIFO ready queue: initially ready jobs follow input order; dependents are considered in input order. Do not mutate jobs.
3. runWorkflow validates the entire graph before calling execute.
4. Process the plan sequentially. Call `execute(id,inputs)` once for every runnable job, where inputs is a Map from its direct dependency IDs to their successful values.
5. Return a Map keyed in plan order with outcomes `{status:"success",value}`, `{status:"failed",error}` (the thrown Error message), or `{status:"skipped"}`.
6. Skip a job when any direct dependency failed or was skipped; never call execute for it. Continue unrelated branches.
7. A synchronous throw and a rejected Promise both become failed outcomes. Each inputs Map is fresh, so mutation of that Map cannot corrupt stored outcomes.
8. Empty workflows return an empty plan/Map. Values returned by execute are assumed immutable; deep cloning arbitrary results is outside this contract.

### Independent delivery exercise

The automated checks above assess the engine contract. To complete the practical course, also deliver a small application outside the lesson sandbox:

1. Put the engine and its tests into separate ES modules in a repository. Add a package manifest, a lockfile when dependencies are installed, and repeatable test/start commands. Use Git commits that another developer can review.
2. Build a browser interface that accepts a workflow, validates it, and shows loading, success, failed, and skipped job states. Use labelled forms, keyboard-operable buttons, safe text rendering, and an announced status area. Keep domain logic separate from DOM adapters.
3. Add unit tests for graph validation and execution, an integration test for the interface, and regressions for invalid stored data, an HTTP failure, and stale responses. Real browser testing is required for keyboard and focus behavior; the sandbox checks alone do not establish accessibility.
4. In browser DevTools, reproduce a failed request, inspect its status and payload, pause at the error boundary, and explain the original cause. Profile a representative large workflow before making a performance change.
5. Document setup from a clean checkout, API assumptions, public versus private configuration, supported browser capabilities, known limitations, and how to deploy and roll back. Run the project's actual tests, lint and build commands and record the results.
6. Ask a reviewer to run the app from your README and exercise one failure scenario without your help. Fix what they cannot reproduce or understand.

This delivery exercise is a manual acceptance rubric. It is not automatically certified by pressing Submit. The curriculum prepares you to build and investigate independently; it does not claim exhaustive knowledge of every JavaScript API or professional experience in every framework.
=== hint
Separate graph planning from execution. Reuse topological indegrees for the plan; before each job inspect dependency statuses and build a fresh inputs Map.
=== starter
function planWorkflow(jobs) {
  // Validate and build a deterministic plan.
}
async function runWorkflow(jobs,execute) {
  // Run only jobs whose dependencies succeeded.
}
=== solution
function planWorkflow(jobs) {
    if (!Array.isArray(jobs))
        throw new Error("Invalid jobs");
    const nodes = new Map();
    for (const job of jobs) {
        if (!job || typeof job.id !== "string" || job.id.length === 0 || !Array.isArray(job.deps) || job.deps.some(d => typeof d !== "string") || nodes.has(job.id))
            throw new Error("Invalid job");
        nodes.set(job.id, { deps: new Set(job.deps), next: [] });
    }
    for (const job of jobs)
        for (const dep of nodes.get(job.id).deps) {
            if (!nodes.has(dep))
                throw new Error("Unknown dependency");
            nodes.get(dep).next.push(job.id);
        }
    const ready = jobs.filter(j => nodes.get(j.id).deps.size === 0).map(j => j.id), plan = [];
    for (let head = 0; head < ready.length; head++) {
        const id = ready[head];
        plan.push(id);
        for (const child of nodes.get(id).next) {
            const node = nodes.get(child);
            node.deps.delete(id);
            if (node.deps.size === 0)
                ready.push(child);
        }
    }
    if (plan.length !== jobs.length)
        throw new Error("Cycle");
    return plan;
}
async function runWorkflow(jobs, execute) {
    const plan = planWorkflow(jobs), byId = new Map(jobs.map(j => [j.id, j])), outcomes = new Map();
    for (const id of plan) {
        const deps = [...new Set(byId.get(id).deps)];
        if (deps.some(dep => outcomes.get(dep).status !== "success")) {
            outcomes.set(id, { status: "skipped" });
            continue;
        }
        const inputs = new Map(deps.map(dep => [dep, outcomes.get(dep).value]));
        try {
            outcomes.set(id, { status: "success", value: await execute(id, inputs) });
        }
        catch (e) {
            outcomes.set(id, { status: "failed", error: e.message });
        }
    }
    return outcomes;
}
=== tests
expr | Plans deterministic dependency order without mutation | (()=>{const jobs=[{id:"release",deps:["test","build"]},{id:"test",deps:["build","build"]},{id:"build",deps:[]},{id:"docs",deps:[]}],before=JSON.stringify(jobs);return planWorkflow(jobs).join()==="build,docs,test,release"&&JSON.stringify(jobs)===before;})()
expr | Validates all work before any side effects | await (async()=>{let called=0,rejected=0;for(const jobs of [[{id:"a",deps:[]},{id:"bad",deps:["missing"]}],[{id:"a",deps:["b"]},{id:"b",deps:["a"]}],[{id:"a",deps:[]},{id:"a",deps:[]}],[{id:"",deps:[]}],[{id:"a",deps:"x"}]])try{await runWorkflow(jobs,()=>called++);}catch{rejected++;}return rejected===5&&called===0;})()
expr | Passes successful dependency values to each execution | await (async()=>{const seen=[];const out=await runWorkflow([{id:"a",deps:[]},{id:"b",deps:["a"]}],async(id,inputs)=>{seen.push(id);return id==="a"?4:inputs.get("a")*3;});return seen.join()==="a,b"&&out instanceof Map&&out.get("b").status==="success"&&out.get("b").value===12;})()
expr | Skips failed branches and keeps independent successes | await (async()=>{const seen=[];const out=await runWorkflow([{id:"a",deps:[]},{id:"b",deps:["a"]},{id:"c",deps:["b"]},{id:"free",deps:[]}],id=>{seen.push(id);if(id==="a")throw new Error("build failed");return 9;});return seen.join()==="a,free"&&out.get("a").error==="build failed"&&out.get("b").status==="skipped"&&out.get("c").status==="skipped"&&out.get("free").value===9;})()
expr | Captures rejected Promises and runs sequentially | await (async()=>{let active=0,peak=0;const out=await runWorkflow([{id:"a",deps:[]},{id:"b",deps:[]}],async id=>{active++;peak=Math.max(peak,active);await Promise.resolve();active--;if(id==="a")throw new Error("rejected");return 2;});return peak===1&&out.get("a").status==="failed"&&out.get("a").error==="rejected"&&out.get("b").value===2;})()
expr | Protects stored results from dependency Map mutation | await (async()=>{const out=await runWorkflow([{id:"a",deps:[]},{id:"b",deps:["a"]},{id:"c",deps:["a"]}],(id,inputs)=>{if(id==="a")return 5;if(id==="b"){inputs.clear();return 1;}return inputs.get("a");});return out.get("a").value===5&&out.get("c").value===5;})()
expr | Handles empty workflows and special IDs | await (async()=>{const empty=await runWorkflow([],()=>{throw new Error("unexpected");});const out=await runWorkflow([{id:"__proto__",deps:[]},{id:"constructor",deps:["__proto__"]}],id=>id);return planWorkflow([]).length===0&&empty.size===0&&out.get("constructor").value==="constructor";})()
