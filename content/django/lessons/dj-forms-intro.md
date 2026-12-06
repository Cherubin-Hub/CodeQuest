---
title: Django Forms & is_valid()
kind: theory_practice
xp: 10
---
=== theory
Django `forms.Form` subclasses validate incoming user dictionaries safely before your view ever touches the data:
```python
from django import forms

class ContactForm(forms.Form):
    name = forms.CharField(min_length=2)
    email = forms.EmailField()
```
Calling `form.is_valid()` validates every field and populates `form.cleaned_data` (or `form.errors`).
=== task
In `forms.py`, define `ContactForm(forms.Form)` with:
1. `name = forms.CharField(min_length=2, max_length=60)`
2. `email = forms.EmailField()`
3. `message = forms.CharField(min_length=5)`
=== hint
Bind a test dict via `ContactForm(data)` and inspect `.is_valid()` and `.cleaned_data`!
=== starter
==> forms.py <==
from django import forms

# Define ContactForm(forms.Form) with name, email, and message
=== solution
==> forms.py <==
from django import forms

class ContactForm(forms.Form):
    name = forms.CharField(min_length=2, max_length=60)
    email = forms.EmailField()
    message = forms.CharField(min_length=5)
=== tests
expr | Accepts valid input into cleaned_data and rejects bad email | ContactForm({"name": "Ada", "email": "ada@py.org", "message": "Hello there"}).is_valid() is True and ContactForm({"name": "A", "email": "nope", "message": "hi"}).is_valid() is False
