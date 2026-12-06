## Lifecycle hooks
| Method | When it runs |
|---|---|
| `ngOnInit()` | Once after the component's inputs are first set |
| `ngAfterViewInit()` | Once after the template and child views render |
| `ngOnDestroy()` | Right before the component is removed (clear timers!) |

## `@ViewChild`
```ts
@ViewChild("searchInput") searchInput!: ElementRef<HTMLInputElement>;

focusInput() {
  this.searchInput.nativeElement?.focus();
}
```
