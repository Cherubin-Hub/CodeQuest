---
title: ENTRYPOINT vs CMD
kind: theory_practice
xp: 10
---
=== theory
Both `ENTRYPOINT` and `CMD` define what runs when a container starts, and they work best together in **exec form** (`["executable", "arg"]`):
- `ENTRYPOINT` fixes the main executable (so the container behaves like a CLI or runner).
- `CMD` provides default arguments to `ENTRYPOINT` that callers can override at `docker run` time.

For example, combining `ENTRYPOINT ["python"]` with `CMD ["app.py"]` executes `python app.py` by default, while `docker run my-img cli.py` runs `python cli.py`.
=== task
Configure `Dockerfile` for a Python script runner:
1. Start from `python:3.12-alpine` and set `WORKDIR /app`.
2. `COPY app.py .` into `/app`.
3. Set `ENTRYPOINT ["python"]` in exec form.
4. Set `CMD ["app.py"]` as the default argument in exec form.
=== hint
Use JSON array syntax for both: `ENTRYPOINT ["python"]` and `CMD ["app.py"]`.
=== setup
==> app.py <==
print("Runner ready")
=== starter
FROM python:3.12-alpine
WORKDIR /app
COPY app.py .
# Configure exec-form ENTRYPOINT and CMD
=== solution
FROM python:3.12-alpine
WORKDIR /app
COPY app.py .
ENTRYPOINT ["python"]
CMD ["app.py"]
=== tests
expr | Uses python:3.12-alpine base image | $image()?.baseImage === "python:3.12-alpine"
expr | Sets exec-form ENTRYPOINT ["python"] | $image()?.entrypoint?.form === "exec" && $image()?.entrypoint?.value.join(" ") === "python"
expr | Sets exec-form CMD ["app.py"] | $image()?.cmd?.form === "exec" && $image()?.cmd?.value.join(" ") === "app.py"
expr | Copies app.py into the image | $image()?.copiedFiles.includes("app.py")
