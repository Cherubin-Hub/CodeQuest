---
title: Custom clean_<field>() Validation
kind: theory_practice
xp: 10
---
=== theory
Beyond `min_length` or `min_value`, add domain validation hooks directly on your Form:
- `clean_username(self)` checks `self.cleaned_data["username"]` and raises `forms.ValidationError("...")` if disallowed
- `clean(self)` validates relationships across multiple fields
=== task
In `forms.py`, implement `HandleForm(forms.Form)` with `handle = forms.CharField(min_length=2)`:
1. Add `clean_handle(self)` converting `val = self.cleaned_data["handle"].lower()`.
2. If `val in ("admin", "root", "system")`, raise `forms.ValidationError("Reserved handle.")`.
3. Otherwise return `val`.
=== hint
Notice `clean_handle(self)` must return the cleaned string when valid so `form.cleaned_data["handle"]` receives the lowercased value!
=== starter
==> forms.py <==
from django import forms

class HandleForm(forms.Form):
    handle = forms.CharField(min_length=2)

    # Add clean_handle(self) blocking admin, root, system
=== solution
==> forms.py <==
from django import forms

class HandleForm(forms.Form):
    handle = forms.CharField(min_length=2)

    def clean_handle(self):
        val = self.cleaned_data["handle"].lower()
        if val in ("admin", "root", "system"):
            raise forms.ValidationError("Reserved handle.")
        return val
=== tests
expr | Rejects reserved handles case-insensitively and lowercases valid handles | HandleForm({"handle": "Admin"}).is_valid() is False and (lambda f: f.is_valid() and f.cleaned_data["handle"] == "coder99")(HandleForm({"handle": "Coder99"}))
