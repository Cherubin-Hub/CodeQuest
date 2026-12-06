## Forms & Validation
- Subclass `forms.Form` (`CharField`, `IntegerField`, `EmailField`, `BooleanField`) or `forms.ModelForm`.
- Check `if form.is_valid():` before reading `form.cleaned_data`; inspect failures via `form.errors`.
- Enforce custom business rules with `clean_<field>(self)` or `clean(self)` raising `forms.ValidationError`.
