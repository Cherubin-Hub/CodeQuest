## Final Project: Event Hub App
Build a multi-file Django **Event Hub** combining:
- `models.py`: `Event` model (`title`, `city`, `capacity`, `published`)
- `forms.py`: `BookingForm` with custom `clean_seats` validation (`1 <= seats <= 10`)
- `templates/base.html` & `templates/events.html`: template inheritance + `{% for %}` loop
- `views.py` & `urls.py`: `/` HTML event list, `/events/<int:id>/` detail with `get_object_or_404`, `/api/events/` JSON feed, and `/events/<int:id>/book/` validated POST booking!
