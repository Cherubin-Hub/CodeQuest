---
title: Dependency Injection with provide and inject
kind: theory_practice
---
=== theory
When a deeply nested component needs data from an ancestor without passing props through every layer in between, use **`provide()`** and **`inject()`**:

```js
// Ancestor component
import { ref, provide } from "vue";
const theme = ref("light");
provide("theme", theme);

// Any descendant component
import { inject } from "vue";
const theme = inject("theme", ref("light"));
```

Any descendant — even several levels deep — can inject `"theme"` and stay reactive!
=== task
1. In `App.vue`, create `const role = ref("guest")` and call `provide("userRole", role)`. Also render `<Toolbar />` and `<button class="promote" @click="role = 'admin'">Promote</button>`.
2. In `components/RoleTag.vue` (inside `Toolbar.vue`), import `inject` from `"vue"`, call `const role = inject("userRole")`, and render `<span class="role">{{ role }}</span>`.
=== hint
`Toolbar.vue` doesn't need any props — `RoleTag.vue` injects `"userRole"` directly from `App.vue`!
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import Toolbar from "./components/Toolbar.vue";

const role = ref("guest");
</script>

<template>
  <Toolbar />
  <button class="promote" @click="role = 'admin'">Promote</button>
</template>

==> components/Toolbar.vue <==
<script setup>
import RoleTag from "./RoleTag.vue";
</script>

<template>
  <header class="bar"><RoleTag /></header>
</template>

==> components/RoleTag.vue <==
<script setup>
// Inject userRole here
const role = "unknown";
</script>

<template>
  <span class="role">{{ role }}</span>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref, provide } from "vue";
import Toolbar from "./components/Toolbar.vue";

const role = ref("guest");
provide("userRole", role);
</script>

<template>
  <Toolbar />
  <button class="promote" @click="role = 'admin'">Promote</button>
</template>

==> components/Toolbar.vue <==
<script setup>
import RoleTag from "./RoleTag.vue";
</script>

<template>
  <header class="bar"><RoleTag /></header>
</template>

==> components/RoleTag.vue <==
<script setup>
import { inject } from "vue";

const role = inject("userRole");
</script>

<template>
  <span class="role">{{ role }}</span>
</template>
=== tests
code | Uses provide and inject | /provide\s*\([\s\S]*inject\s*\(/
expr | Deeply nested RoleTag shows guest initially | $text(".bar .role") === "guest"
expr | Clicking Promote updates deeply nested RoleTag to admin | (await $click(".promote"), $text(".bar .role") === "admin")
