## Defining routes (`app/app.routes.ts`)
```ts
export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "books/:id", component: BookDetailComponent },
  { path: "**", component: NotFoundComponent },
];
```
## Providing & rendering routes
```ts
// main.ts
bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });
```
```html
<nav>
  <a routerLink="/" routerLinkActive="active">Home</a>
</nav>
<router-outlet></router-outlet>
```
## Reading params & navigating in code
```ts
private route = inject(ActivatedRoute);
private router = inject(Router);
const id = this.route.snapshot.paramMap.get("id");
this.router.navigate(["/books", id]);
```
