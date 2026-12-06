## Template-driven forms (`FormsModule`)
```html
<form (ngSubmit)="submit()">
  <input name="email" [(ngModel)]="email" required />
  <button [disabled]="!email">Send</button>
</form>
```
## Reactive forms (`ReactiveFormsModule`)
```ts
form = new FormGroup({
  name: new FormControl("", [Validators.required, Validators.minLength(3)]),
  email: new FormControl("", [Validators.required, Validators.email]),
});
```
```html
<form [formGroup]="form" (ngSubmit)="save()">
  <input formControlName="name" />
  <input formControlName="email" />
  <button [disabled]="form.invalid">Join</button>
</form>
```
