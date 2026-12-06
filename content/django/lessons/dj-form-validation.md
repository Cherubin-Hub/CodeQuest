---
title: Using Forms Inside Views
kind: theory_practice
xp: 10
---
=== theory
Inside a POST view, pass `request.POST` to your Form class:
- When `form.is_valid()` is `True`, read typed values cleanly from `form.cleaned_data` and respond `201` (or redirect)
- Otherwise respond `400` with `form.errors`
=== task
In `views.py`, build `signup(request)` using `SignupForm` from `forms.py`:
- On `POST`: validate `SignupForm(request.POST)`; if valid return `JsonResponse({"joined": form.cleaned_data["username"], "age": form.cleaned_data["age"]}, status=201)`, else return `JsonResponse({"errors": form.errors}, status=400)`.
=== hint
Notice `IntegerField` automatically converts `"24"` into the Python integer `24` inside `form.cleaned_data["age"]`!
=== starter
==> forms.py <==
from django import forms

class SignupForm(forms.Form):
    username = forms.CharField(min_length=3)
    age = forms.IntegerField(min_value=13)

==> views.py <==
from django.http import JsonResponse
from forms import SignupForm

def signup(request):
    return JsonResponse({}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("signup/", views.signup),
]
=== solution
==> forms.py <==
from django import forms

class SignupForm(forms.Form):
    username = forms.CharField(min_length=3)
    age = forms.IntegerField(min_value=13)

==> views.py <==
from django.http import JsonResponse
from forms import SignupForm

def signup(request):
    form = SignupForm(request.POST)
    if form.is_valid():
        return JsonResponse({
            "joined": form.cleaned_data["username"],
            "age": form.cleaned_data["age"],
        }, status=201)
    return JsonResponse({"errors": form.errors}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("signup/", views.signup),
]
=== tests
expr | Valid POST returns 201 with int age and underage POST returns 400 errors | client.post("/signup/", {"username": "ada", "age": "21"}).status_code == 201 and client.post("/signup/", {"username": "ada", "age": "21"}).json() == {"joined": "ada", "age": 21} and client.post("/signup/", {"username": "x", "age": "10"}).status_code == 400
