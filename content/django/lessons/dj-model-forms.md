---
title: ModelForm & .save()
kind: theory_practice
xp: 10
---
=== theory
Why rewrite model fields inside a form when `forms.ModelForm` derives fields straight from your `Model` and gives you `.save()` for free?
```python
class NoteForm(forms.ModelForm):
    class Meta:
        model = Note
        fields = ["title", "pinned"]
```
=== task
1. In `models.py`, `Note(models.Model)` has `title = models.CharField(max_length=80)` and `pinned = models.BooleanField(default=False)`.
2. In `forms.py`, define `NoteForm(forms.ModelForm)` with `Meta.model = Note` and `Meta.fields = ["title", "pinned"]`.
=== hint
Inside `NoteForm`, declare nested `class Meta:` setting `model = Note` and `fields = ["title", "pinned"]`.
=== starter
==> models.py <==
from django.db import models

class Note(models.Model):
    title = models.CharField(max_length=80)
    pinned = models.BooleanField(default=False)

==> forms.py <==
from django import forms
from models import Note

# Define NoteForm(forms.ModelForm)
=== solution
==> models.py <==
from django.db import models

class Note(models.Model):
    title = models.CharField(max_length=80)
    pinned = models.BooleanField(default=False)

==> forms.py <==
from django import forms
from models import Note

class NoteForm(forms.ModelForm):
    class Meta:
        model = Note
        fields = ["title", "pinned"]
=== tests
expr | ModelForm validates and saves Note row into database | (lambda f: f.is_valid() and f.save().title == "Ship App" and models.Note.objects.count() == 1)(forms.NoteForm({"title": "Ship App", "pinned": True})) and forms.NoteForm({"title": ""}).is_valid() is False
