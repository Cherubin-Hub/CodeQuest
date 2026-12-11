---
title: Order Dependencies and Detect Cycles
kind: mastery
---
=== theory
A topological ordering places every dependency before its dependent. Kahn’s algorithm counts unmet dependencies, queues zero-count nodes, then releases dependents as nodes are removed. If fewer than all nodes are processed, a cycle exists. Validate unknown dependencies and duplicate IDs before ordering; a cycle is not the only invalid graph.
=== task
Write `orderJobs(jobs)` for `{id,deps}` records with unique string IDs. Return IDs in dependency order. Queue initially ready jobs in input order and process each job’s dependents in input order. Duplicate dependency names count once. Throw Error for duplicate IDs, missing dependencies, or cycles. Do not mutate input.
=== hint
Deduplicate each dependency list with Set. Build reverse edges, release zero-dependency nodes through a queue, then compare processed count.
=== starter
function orderJobs(jobs) {
  // Build indegrees and dependent lists.
}
=== solution
function orderJobs(jobs) {
    const nodes = new Map();
    for (const job of jobs) {
        if (nodes.has(job.id))
            throw new Error("Duplicate ID");
        nodes.set(job.id, { deps: new Set(job.deps), next: [] });
    }
    for (const job of jobs)
        for (const dep of nodes.get(job.id).deps) {
            if (!nodes.has(dep))
                throw new Error("Missing dependency");
            nodes.get(dep).next.push(job.id);
        }
    const ready = jobs.filter(j => nodes.get(j.id).deps.size === 0).map(j => j.id), out = [];
    for (let head = 0; head < ready.length; head++) {
        const id = ready[head];
        out.push(id);
        for (const next of nodes.get(id).next) {
            const node = nodes.get(next);
            node.deps.delete(id);
            if (node.deps.size === 0)
                ready.push(next);
        }
    }
    if (out.length !== jobs.length)
        throw new Error("Cycle");
    return out;
}
=== tests
expr | Orders a dependency graph deterministically | orderJobs([{id:"c",deps:["a","b"]},{id:"a",deps:[]},{id:"b",deps:["a","a"]}]).join()==="a,b,c"
expr | Rejects cycles and unknown dependencies | (()=>{let n=0;for(const jobs of [[{id:"a",deps:["b"]},{id:"b",deps:["a"]}],[{id:"a",deps:["missing"]}],[{id:"a",deps:[]},{id:"a",deps:[]}]])try{orderJobs(jobs);}catch{n++;}return n===3&&orderJobs([]).length===0;})()
expr | Preserves input dependencies | (()=>{const jobs=[{id:"a",deps:[]},{id:"b",deps:["a"]}],before=JSON.stringify(jobs);orderJobs(jobs);return JSON.stringify(jobs)===before;})()
