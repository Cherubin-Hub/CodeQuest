---
title: Challenge: Validated Room Reservation Form
kind: mastery
xp: 25
gems: 5
---
=== theory
Implement cross-field `clean()` validation on a `forms.Form` and wire it cleanly into a Django endpoint.
=== task
1. In `forms.py`, build `BookingForm(forms.Form)` with:
   - `guest = forms.CharField(min_length=2)`
   - `email = forms.EmailField()`
   - `nights = forms.IntegerField(min_value=1, max_value=14)`
   - `vip = forms.BooleanField(required=False)`
   - Override `clean(self)`: if `self.cleaned_data.get("vip") and self.cleaned_data.get("nights", 0) < 2`, raise `forms.ValidationError("VIP bookings require at least 2 nights.")`. Return `self.cleaned_data`.
2. In `views.py`, handle `POST /reserve/` returning `201` `{"reserved": guest, "nights": nights}` when valid or `400` `{"errors": form.errors}` when invalid.
=== hint
Check `self.cleaned_data.get("vip")` safely inside `clean(self)`!
=== starter
==> forms.py <==
from django import forms

# Define BookingForm with guest, email, nights, vip, and clean()

==> views.py <==
from django.http import JsonResponse
from forms import BookingForm

def reserve(request):
    return JsonResponse({}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("reserve/", views.reserve),
]
=== solution
==> forms.py <==
from django import forms

class BookingForm(forms.Form):
    guest = forms.CharField(min_length=2)
    email = forms.EmailField()
    nights = forms.IntegerField(min_value=1, max_value=14)
    vip = forms.BooleanField(required=False)

    def clean(self):
        if self.cleaned_data.get("vip") and self.cleaned_data.get("nights", 0) < 2:
            raise forms.ValidationError("VIP bookings require at least 2 nights.")
        return self.cleaned_data

==> views.py <==
from django.http import JsonResponse
from forms import BookingForm

def reserve(request):
    form = BookingForm(request.POST)
    if form.is_valid():
        return JsonResponse({
            "reserved": form.cleaned_data["guest"],
            "nights": form.cleaned_data["nights"],
        }, status=201)
    return JsonResponse({"errors": form.errors}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("reserve/", views.reserve),
]
=== tests
expr | Enforces field bounds and cross-field VIP minimum nights rule | client.post("/reserve/", {"guest": "Ada", "email": "ada@hotel.io", "nights": 1, "vip": True}).status_code == 400 and client.post("/reserve/", {"guest": "Ada", "email": "ada@hotel.io", "nights": 3, "vip": True}).status_code == 201 and client.post("/reserve/", {"guest": "Sam", "email": "bad-email", "nights": 2}).status_code == 400
