---
title: Dynamic Components with component :is
kind: theory_practice
---
=== theory
When building tabbed views or multi-step wizards, Vue's built-in **`<component :is="...">`** swaps between different components dynamically:

```vue
<script setup>
import { ref } from "vue";
import TabHome from "./TabHome.vue";
import TabSettings from "./TabSettings.vue";

const tabs = { Home: TabHome, Settings: TabSettings };
const activeTab = ref("Home");
</script>

<template>
  <component :is="tabs[activeTab]" />
</template>
```

Whenever `activeTab` changes, Vue mounts the matching component!
=== task
In `App.vue`:
1. Map `tabs = { Profile: ProfileTab, Billing: BillingTab }` and keep `current = ref("Profile")`.
2. Render buttons `.tab-profile` and `.tab-billing` to switch `current`.
3. Render `<component :is="tabs[current]" />` below the buttons.
=== hint
Write `<component :is="tabs[current]" />` in `<template>`.
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import ProfileTab from "./components/ProfileTab.vue";
import BillingTab from "./components/BillingTab.vue";

const tabs = {
  Profile: ProfileTab,
  Billing: BillingTab,
};
const current = ref("Profile");
</script>

<template>
  <button class="tab-profile" @click="current = 'Profile'">Profile</button>
  <button class="tab-billing" @click="current = 'Billing'">Billing</button>
  <!-- Add <component :is="..." /> here -->
</template>

==> components/ProfileTab.vue <==
<template>
  <div class="panel"><h2>Profile Settings</h2></div>
</template>

==> components/BillingTab.vue <==
<template>
  <div class="panel"><h2>Billing History</h2></div>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import ProfileTab from "./components/ProfileTab.vue";
import BillingTab from "./components/BillingTab.vue";

const tabs = {
  Profile: ProfileTab,
  Billing: BillingTab,
};
const current = ref("Profile");
</script>

<template>
  <button class="tab-profile" @click="current = 'Profile'">Profile</button>
  <button class="tab-billing" @click="current = 'Billing'">Billing</button>
  <component :is="tabs[current]" />
</template>

==> components/ProfileTab.vue <==
<template>
  <div class="panel"><h2>Profile Settings</h2></div>
</template>

==> components/BillingTab.vue <==
<template>
  <div class="panel"><h2>Billing History</h2></div>
</template>
=== tests
code | Uses <component :is=...> | /<component\s+:is=/
expr | Starts on Profile Settings | $text(".panel h2") === "Profile Settings"
expr | Clicking Billing swaps to Billing History | (await $click(".tab-billing"), $text(".panel h2") === "Billing History")
