## Props, Emits, and Models in `<script setup>`
```vue
<script setup>
const props = defineProps({ title: String, count: { type: Number, default: 0 } });
const emit = defineEmits(["removed"]);
const rating = defineModel({ default: 0 });
</script>
```
- Pass props down with `:title="val"`.
- Listen to child events with `@removed="handler($event)"`.
- Bind `defineModel()` with `v-model="parentRef"` on the child tag.
