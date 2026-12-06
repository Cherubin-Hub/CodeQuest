## `v-bind` shorthand `:`
```html
<img :src="avatarUrl" :alt="userName" />
<button :disabled="isLoading">Save</button>
<div v-bind="attrsObj">Multi-bind</div>
```
## Dynamic `:class` and `:style`
| Syntax | Example |
|---|---|
| Object class | `:class="{ active: isSelected, error: hasError }"` |
| Array class | `:class="[baseClass, { bold: isBold }]"` |
| Object style | `:style="{ color: accent, fontSize: size + 'px' }"` |
