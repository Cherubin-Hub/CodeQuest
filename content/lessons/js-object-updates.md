---
title: Update One Named Property
kind: theory_practice
---
=== theory
Object properties are writable unless restricted. `item.stock = 4` changes one field on the same object. This differs from copying: every reference to that object sees the change. Mutation can be appropriate when an API explicitly owns the record, but a reusable helper should state whether it mutates or returns a new value.
=== task
Write renamePlayer(player,name) returning a new record with its name changed. Preserve every other property and leave player unchanged.
=== hint
Spread the original before writing the replacement name.
=== starter
function renamePlayer(player,name){}
=== solution
function renamePlayer(player, name) {
    return { ...player, name };
}
=== tests
expr | Returns a changed copy | (()=>{const p={name:"A",xp:4},q=renamePlayer(p,"B");return q!==p&&q.name==="B"&&q.xp===4&&p.name==="A";})()
