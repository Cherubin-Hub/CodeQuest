## Composables (`composables/useCounter.js`)
```js
import { ref } from "vue";

export function useCounter(start = 0) {
  const count = ref(start);
  const inc = () => count.value++;
  return { count, inc };
}
```
## `provide` and `inject`
```js
// Ancestor
provide("theme", themeRef);
// Descendant
const theme = inject("theme", "light");
```
