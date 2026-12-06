## Final Project: Workshop Hub
Combine everything from Vue Beginner:
- Routes in `router.js` wired with `createApp(App).use(router)` in `main.js`
- Shared `useWorkshops()` composable holding workshops and registered IDs
- Reusable `WorkshopCard.vue` with `defineProps`, `defineEmits`, and `<router-link>`
- Dynamic `/workshops/:id` detail view using `useRoute()`
- Validated registration form with `v-model` and `computed()`
