## Forms, Dark Mode & Customization
- **Form controls**: `w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500`.
- **Dark mode**: Prefix utilities with `dark:` (`dark:bg-slate-900`, `dark:text-white`, `dark:border-slate-700`).
- **Tailwind v4 `@theme` & `@apply`**:
  ```css
  @theme {
    --color-brand: #0ea5e9;
  }
  .btn {
    @apply px-4 py-2 rounded-lg font-semibold bg-brand text-white;
  }
  ```
