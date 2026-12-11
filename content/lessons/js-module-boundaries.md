---
title: Separate Domain Logic from Presentation
kind: theory_practice
---
=== theory
A useful module boundary separates pure calculations from presentation and side effects. Domain code should not need document, storage, or network just to compute a value. The entry module can format the result. This separation makes tests small and allows the same calculation to serve a command line, browser page, or server.
=== task
Create totals.js exporting total(lines), summing price*quantity and handling []. index.js exports invoice(lines), returning {count,total} where count sums quantities. Do not mutate input.
=== hint
Keep arithmetic in totals.js; import it from the composition module.
=== starter
==> totals.js <==
// Pure total calculation.
==> index.js <==
// Compose an invoice summary.
=== setup
{"runtime":"modules"}
=== solution
==> totals.js <==
export function total(lines){return lines.reduce((sum,line)=>sum+line.price*line.quantity,0);}
==> index.js <==
import {total} from "./totals.js";export function invoice(lines){return {count:lines.reduce((sum,line)=>sum+line.quantity,0),total:total(lines)};}
=== tests
expr | Calculates using a module dependency | (()=>{const a=[{price:3,quantity:2},{price:5,quantity:1}],before=JSON.stringify(a),r=entry.invoice(a);return r.count===3&&r.total===11&&JSON.stringify(a)===before;})()
expr | Handles empty input | entry.invoice([]).total===0&&entry.invoice([]).count===0
