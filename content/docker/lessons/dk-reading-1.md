---
title: Reading a Service Dockerfile
kind: theory_practice
xp: 10
---
=== theory
When onboarding onto a containerized repository, read its `Dockerfile` from `FROM` downward to see:
- Which runtime and working directory it uses (`FROM`, `WORKDIR`)
- How dependencies and source files are copied (`COPY`, `RUN`)
- Which port and launch command are missing or misconfigured (`EXPOSE`, `CMD`)
=== task
Read the starter `Dockerfile` and workspace files (`requirements.txt`, `app.py`). Add the missing `EXPOSE 8000` and exec-form `CMD ["python", "app.py"]` instructions at the bottom of `Dockerfile`.
=== hint
Add `EXPOSE 8000` followed by `CMD ["python", "app.py"]` after `COPY app.py .`.
=== setup
==> requirements.txt <==
flask==3.0.0
==> app.py <==
print("Flask service on 8000")
=== starter
FROM python:3.12-alpine
WORKDIR /srv/app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
# Add missing EXPOSE 8000 and exec-form CMD ["python", "app.py"]
=== solution
FROM python:3.12-alpine
WORKDIR /srv/app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
EXPOSE 8000
CMD ["python", "app.py"]
=== tests
expr | Preserves WORKDIR /srv/app and copied files | $image()?.workdir === "/srv/app" && $image()?.copiedFiles.includes("app.py")
expr | Exposes port 8000 | $image()?.expose.includes("8000")
expr | Sets exec-form CMD ["python", "app.py"] | $image()?.cmd?.form === "exec" && $image()?.cmd?.value.join(" ") === "python app.py"
