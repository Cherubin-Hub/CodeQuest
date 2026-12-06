---
title: Password Hashing & Auth Helpers
kind: theory_practice
xp: 10
---
=== theory
Django never stores plain-text passwords. Hash passwords on registration with `make_password(raw)` and verify on login with `check_password(raw, stored_hash)` (from `django.contrib.auth.hashers`).
=== task
1. In `models.py`, define `Account(models.Model)` with `username = models.CharField(max_length=50)` and `password_hash = models.CharField(max_length=200)`.
2. In `views.py`:
   - `register(request)`: saves `Account.objects.create(username=u, password_hash=make_password(pw))` and returns `JsonResponse({"username": u}, status=201)`.
   - `login(request)`: checks `Account.objects.filter(username=u).first()`; returns `JsonResponse({"ok": True})` if `acct and check_password(pw, acct.password_hash)`, else `JsonResponse({"ok": False}, status=401)`.
=== hint
Import `make_password` and `check_password` cleanly from `django.contrib.auth.hashers`!
=== starter
==> models.py <==
from django.db import models

class Account(models.Model):
    username = models.CharField(max_length=50)
    password_hash = models.CharField(max_length=200)

==> views.py <==
from django.http import JsonResponse
from models import Account

def register(request):
    return JsonResponse({}, status=400)

def login(request):
    return JsonResponse({"ok": False}, status=401)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("register/", views.register),
    path("login/", views.login),
]
=== solution
==> models.py <==
from django.db import models

class Account(models.Model):
    username = models.CharField(max_length=50)
    password_hash = models.CharField(max_length=200)

==> views.py <==
from django.http import JsonResponse
from django.contrib.auth.hashers import make_password, check_password
from models import Account

def register(request):
    u = request.POST.get("username", "").strip()
    pw = request.POST.get("password", "")
    if not u or len(pw) < 4:
        return JsonResponse({"error": "Invalid credentials"}, status=400)
    Account.objects.create(username=u, password_hash=make_password(pw))
    return JsonResponse({"username": u}, status=201)

def login(request):
    u = request.POST.get("username", "").strip()
    pw = request.POST.get("password", "")
    acct = Account.objects.filter(username=u).first()
    if acct and check_password(pw, acct.password_hash):
        return JsonResponse({"ok": True})
    return JsonResponse({"ok": False}, status=401)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("register/", views.register),
    path("login/", views.login),
]
=== tests
expr | Register stores hashed password (not plaintext) and login verifies it | client.post("/register/", {"username": "ada", "password": "secret99"}).status_code == 201 and models.Account.objects.first().password_hash != "secret99" and client.post("/login/", {"username": "ada", "password": "secret99"}).json()["ok"] is True and client.post("/login/", {"username": "ada", "password": "wrong"}).status_code == 401
