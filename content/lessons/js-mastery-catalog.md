---
title: Mastery: Searchable Product Catalog
kind: mastery
---
=== theory
Combine object records, array pipelines, and immutable sorting into one query function. Normalize only the comparison text, preserving original display names. Apply selection before ordering, and use explicit tie-breaking so results are reproducible. A function that owns no state is easier to reuse and test.
=== task
Write `searchProducts(products, query, maxPrice)` returning names for products whose name includes query case-insensitively and whose price is at most maxPrice. Sort by price ascending, then name ascending for ties. Do not mutate input. Names use ASCII letters.
=== hint
Filter first, then sort the filtered array by price and name, and map the result to display names.
=== starter
function searchProducts(products, query, maxPrice) {
  // Select, sort a new array, then project names.
}
=== solution
function searchProducts(products, query, maxPrice) {
    return products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) && p.price <= maxPrice).sort((a, b) => a.price - b.price || a.name.localeCompare(b.name)).map(p => p.name);
}
=== tests
expr | Combines case-insensitive search and price boundary | searchProducts([{name:"Tea",price:3},{name:"TEAPOT",price:9},{name:"Milk",price:1}],"tea",3).join()==="Tea"
expr | Orders ties and preserves input | (() => { const p=[{name:"Z",price:2},{name:"B",price:1},{name:"A",price:1}]; return searchProducts(p,"",2).join()==="A,B,Z" && p[0].name==="Z" && searchProducts([],"",5).length===0; })()
