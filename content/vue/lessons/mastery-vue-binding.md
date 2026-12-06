---
title: Mastery Challenge
kind: mastery
---
=== theory
Put interpolation, `ref()`, `:src`, `:alt`, `:disabled`, `:class`, and `:style` together to build an interactive **Product Card**!
=== task
Complete `App.vue`:
1. Keep `inStock = ref(true)`, `featured = ref(true)`, `accent = ref("#41b883")`, and `imageUrl = "https://example.com/keyboard.png"`, `title = "Mechanical Keyboard"`, `price = 89`.
2. On `<div class="product">`, bind `:class="{ featured: featured, soldout: !inStock }"` and `:style="{ borderColor: accent }"`.
3. Render `<img :src="imageUrl" :alt="title" />`, `<h2>{{ title }}</h2>`, `<p class="price">{{ price }} USD</p>`.
4. Render `<button class="buy" :disabled="!inStock">{{ inStock ? "Add to Cart" : "Out of Stock" }}</button>` and `<button class="toggle" @click="inStock = !inStock">Toggle Stock</button>`.
=== hint
Notice both `:disabled="!inStock"` and the `soldout: !inStock` class key react when `inStock` flips!
=== starter
<script setup>
import { ref } from "vue";

const title = "Mechanical Keyboard";
const price = 89;
const imageUrl = "https://example.com/keyboard.png";
const inStock = ref(true);
const featured = ref(true);
const accent = ref("#41b883");
</script>

<template>
  <div class="product">
    <img />
    <h2>{{ title }}</h2>
    <p class="price">{{ price }} USD</p>
    <button class="buy">Add to Cart</button>
    <button class="toggle" @click="inStock = !inStock">Toggle Stock</button>
  </div>
</template>
=== solution
<script setup>
import { ref } from "vue";

const title = "Mechanical Keyboard";
const price = 89;
const imageUrl = "https://example.com/keyboard.png";
const inStock = ref(true);
const featured = ref(true);
const accent = ref("#41b883");
</script>

<template>
  <div class="product" :class="{ featured: featured, soldout: !inStock }" :style="{ borderColor: accent }">
    <img :src="imageUrl" :alt="title" />
    <h2>{{ title }}</h2>
    <p class="price">{{ price }} USD</p>
    <button class="buy" :disabled="!inStock">{{ inStock ? "Add to Cart" : "Out of Stock" }}</button>
    <button class="toggle" @click="inStock = !inStock">Toggle Stock</button>
  </div>
</template>
=== tests
expr | Starts featured, in stock, with bound image and border color | $(".product")?.classList.contains("featured") === true && $(".product")?.classList.contains("soldout") === false && !!$(".product")?.style.borderColor && $("img")?.getAttribute("src") === "https://example.com/keyboard.png" && $("button.buy")?.disabled === false
expr | Toggling stock adds soldout class and disables Buy button | (await $click("button.toggle"), $(".product")?.classList.contains("soldout") === true && $("button.buy")?.disabled === true && $text("button.buy") === "Out of Stock")
