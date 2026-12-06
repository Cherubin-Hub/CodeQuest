---
title: Final Project: Event Hub App
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Django Beginner** to build **Event Hub**:
- `models.py`: `Event` model (`title`, `city`, `capacity`, `published`)
- `forms.py`: `BookingForm` validating `attendee` (`min_length=2`), `email` (`EmailField`), and `seats` (`1 <= seats <= 10`)
- `templates/base.html` & `templates/events.html`: template inheritance + `{% for %}` loop
- `views.py` & `urls.py`:
  - `GET /` (`name="event-list"`) rendering `"events.html"` for published events
  - `GET /events/<int:id>/` (`name="event-detail"`) rendering detail via `get_object_or_404`
  - `GET /api/events/` returning JSON list of published events
  - `POST /events/<int:id>/book/` validating `BookingForm`, reducing `event.capacity` (400 if insufficient capacity or invalid form), saving, and returning `201` confirmation JSON!
=== task
Complete all files cleanly:
1. In `models.py`, finish `Event(models.Model)` and verify the 2 seeded published events + 1 hidden unpublished event (`"Draft Workshop"`).
2. In `forms.py`, finish `BookingForm(forms.Form)` with `attendee`, `email`, and `seats` (`min_value=1`, `max_value=10`).
3. In `templates/events.html`, extend `"base.html"` (`{% extends "base.html" %}`) and render `<li>{{ e.title }} ({{ e.city }} · {{ e.capacity }} seats)</li>` inside `<ul>` for `events`.
4. In `views.py`, implement `event_list`, `event_detail`, `api_events`, and `book_event` cleanly, and wire every route in `urls.py`.
=== hint
In `book_event(request, id)`, check `if form.is_valid():` first, then check `if seats > event.capacity:` returning `400` before updating `event.capacity -= seats; event.save()`.
=== starter
==> models.py <==
from django.db import models

class Event(models.Model):
    title = models.CharField(max_length=120)
    city = models.CharField(max_length=60)
    capacity = models.IntegerField(default=20)
    published = models.BooleanField(default=True)

Event.objects.create(title="Django Summit", city="Remote", capacity=15, published=True)
Event.objects.create(title="ORM Workshop", city="Berlin", capacity=8, published=True)
Event.objects.create(title="Draft Workshop", city="NYC", capacity=10, published=False)

==> forms.py <==
from django import forms

class BookingForm(forms.Form):
    # Define attendee, email, and seats (1..10)
    pass

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_http_methods
from models import Event
from forms import BookingForm

def event_list(request):
    return render(request, "events.html", {"events": []})

def event_detail(request, id):
    return JsonResponse({})

def api_events(request):
    return JsonResponse({"events": []})

@require_http_methods(["POST"])
def book_event(request, id):
    return JsonResponse({}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    # Wire "", events/<int:id>/, api/events/, and events/<int:id>/book/
]

==> templates/base.html <==
<header>Event Hub</header>
<main>{% block content %}{% endblock %}</main>

==> templates/events.html <==
{% extends "base.html" %}
{% block content %}
<h1>Upcoming Events</h1>
<ul></ul>
{% endblock %}

==> templates/event_detail.html <==
{% extends "base.html" %}
{% block content %}
<h1>{{ event.title }}</h1>
<p>{{ event.city }} · {{ event.capacity }} seats left</p>
{% endblock %}
=== solution
==> models.py <==
from django.db import models

class Event(models.Model):
    title = models.CharField(max_length=120)
    city = models.CharField(max_length=60)
    capacity = models.IntegerField(default=20)
    published = models.BooleanField(default=True)

Event.objects.create(title="Django Summit", city="Remote", capacity=15, published=True)
Event.objects.create(title="ORM Workshop", city="Berlin", capacity=8, published=True)
Event.objects.create(title="Draft Workshop", city="NYC", capacity=10, published=False)

==> forms.py <==
from django import forms

class BookingForm(forms.Form):
    attendee = forms.CharField(min_length=2)
    email = forms.EmailField()
    seats = forms.IntegerField(min_value=1, max_value=10)

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_http_methods
from models import Event
from forms import BookingForm

def event_list(request):
    events = Event.objects.filter(published=True).order_by("id")
    return render(request, "events.html", {"events": events})

def event_detail(request, id):
    event = get_object_or_404(Event, id=id, published=True)
    return render(request, "event_detail.html", {"event": event})

def api_events(request):
    qs = Event.objects.filter(published=True).order_by("id")
    return JsonResponse({"events": list(qs.values("id", "title", "city", "capacity"))})

@require_http_methods(["POST"])
def book_event(request, id):
    event = get_object_or_404(Event, id=id, published=True)
    form = BookingForm(request.POST)
    if not form.is_valid():
        return JsonResponse({"errors": form.errors}, status=400)
    seats = form.cleaned_data["seats"]
    if seats > event.capacity:
        return JsonResponse({"error": "Not enough seats available"}, status=400)
    event.capacity -= seats
    event.save()
    return JsonResponse({
        "confirmed": form.cleaned_data["attendee"],
        "event": event.title,
        "remaining": event.capacity,
    }, status=201)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.event_list, name="event-list"),
    path("events/<int:id>/", views.event_detail, name="event-detail"),
    path("api/events/", views.api_events, name="api-events"),
    path("events/<int:id>/book/", views.book_event, name="event-book"),
]

==> templates/base.html <==
<header>Event Hub</header>
<main>{% block content %}{% endblock %}</main>

==> templates/events.html <==
{% extends "base.html" %}
{% block content %}
<h1>Upcoming Events</h1>
<ul>
{% for e in events %}
  <li>{{ e.title }} ({{ e.city }} · {{ e.capacity }} seats)</li>
{% empty %}
  <li>No upcoming events</li>
{% endfor %}
</ul>
{% endblock %}

==> templates/event_detail.html <==
{% extends "base.html" %}
{% block content %}
<h1>{{ event.title }}</h1>
<p>{{ event.city }} · {{ event.capacity }} seats left</p>
{% endblock %}
=== tests
expr | Home page renders inherited header and published events only | (lambda t: "<header>Event Hub</header>" in t and "Django Summit (Remote · 15 seats)" in t and "Draft Workshop" not in t)(client.get("/").text)
expr | Detail route returns 200 for published event and 404 for unpublished/missing | client.get("/events/2/").status_code == 200 and "ORM Workshop" in client.get("/events/2/").text and client.get("/events/3/").status_code == 404 and client.get("/events/99/").status_code == 404
expr | Booking POST validates form, checks capacity, decrements seats, and updates JSON API | client.get("/events/2/book/").status_code == 405 and client.post("/events/2/book/", {"attendee": "Ada", "email": "bad", "seats": 2}).status_code == 400 and client.post("/events/2/book/", {"attendee": "Ada", "email": "ada@py.dev", "seats": 9}).status_code == 400 and client.post("/events/2/book/", {"attendee": "Ada", "email": "ada@py.dev", "seats": 3}).json() == {"confirmed": "Ada", "event": "ORM Workshop", "remaining": 5} and client.get("/api/events/").json()["events"][1]["capacity"] == 5
