---
title: Packages and pyproject.toml
kind: theory_practice
---
=== theory
When one module grows too big, you split it into a **package**: a folder of modules with an `__init__.py` file. Dots in an import follow the folders:

```
plant_pal/
├── pyproject.toml
└── src/plant_pal/
    ├── __init__.py
    ├── watering.py
    └── cli.py
```

```python
from plant_pal.watering import next_watering
```

`pyproject.toml` describes the project to tools like pip: its name, version, the Python it needs, its dependencies and its commands.

```toml
[project]
name = "plant-pal"
version = "0.4.1"
requires-python = ">=3.12"
dependencies = ["requests>=2.31", "rich"]

[project.scripts]
plant-pal = "plant_pal.cli:main"
```

The `scripts` entry tells pip to create a `plant-pal` command that calls `main()` from `plant_pal/cli.py`.

Each project should get its own **virtual environment**: a private folder of installed packages, so two projects never fight over versions.

```
python -m venv .venv
source .venv/bin/activate        (Windows: .venv\Scripts\activate)
pip install -e .
```

`pip install -e .` installs your project and its dependencies in editable mode. To read TOML from Python, use the built-in `tomllib`: open the file in binary mode (`"rb"`) and `tomllib.load(f)` gives you a plain dict.
=== task
The lesson folder contains this `pyproject.toml` for a hiking app:

```toml
[project]
name = "trail-log"
version = "1.2.0"
description = "Log your hikes from the terminal"
requires-python = ">=3.11"
dependencies = [
    "rich>=13",
    "platformdirs",
]

[project.scripts]
trail-log = "trail_log.cli:main"

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
```

1. Import `tomllib`, open `pyproject.toml` in binary mode inside a `with` block, and load it into a variable named `config`.
2. Print the name, version and required Python as `trail-log 1.2.0 (Python >=3.11)`, then the description on its own line.
3. Print `Dependencies: 2`, then each dependency on its own line after `- `.
4. For each entry in `[project.scripts]`, split the target at `":"` and print `Command trail-log runs main() from trail_log.cli`.

Read every value from `config`: don't type the version or the dependencies into your code.

Expected output:

```
trail-log 1.2.0 (Python >=3.11)
Log your hikes from the terminal
Dependencies: 2
- rich>=13
- platformdirs
Command trail-log runs main() from trail_log.cli
```
=== hint
`[project.scripts]` becomes `config["project"]["scripts"]`, a dict. Loop over its `.items()`, and `target.split(":")` gives the module and the function name.
=== setup
from pathlib import Path as _Path
_Path("pyproject.toml").write_text('''[project]
name = "trail-log"
version = "1.2.0"
description = "Log your hikes from the terminal"
requires-python = ">=3.11"
dependencies = [
    "rich>=13",
    "platformdirs",
]

[project.scripts]
trail-log = "trail_log.cli:main"

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
''')
del _Path
=== starter
# 1. Load pyproject.toml into config
# Your code here

# 2-4. Print the project summary
# Your code here
=== solution
import tomllib

with open("pyproject.toml", "rb") as f:
    config = tomllib.load(f)

project = config["project"]
print(f"{project['name']} {project['version']} (Python {project['requires-python']})")
print(project["description"])

print(f"Dependencies: {len(project['dependencies'])}")
for dependency in project["dependencies"]:
    print(f"- {dependency}")

for command, target in project["scripts"].items():
    module, function = target.split(":")
    print(f"Command {command} runs {function}() from {module}")
=== tests
code | Loads the file with tomllib.load() | /tomllib\.load\s*\(/
code | Opens the file in binary mode | /["']rb["']/
expr | config holds the parsed TOML | config["project"]["version"] == "1.2.0" and config["build-system"]["requires"] == ["hatchling"]
nocode | Reads values instead of typing them in | /1\.2\.0|platformdirs|rich>=/
output | Prints the project summary | trail-log 1.2.0 (Python >=3.11)\nLog your hikes from the terminal\nDependencies: 2\n- rich>=13\n- platformdirs\nCommand trail-log runs main() from trail_log.cli
=== quiz
? Which file marks a folder as a regular Python package?
+ `__init__.py`
- `pyproject.toml`
- `main.py`
> A folder with an `__init__.py` is a regular package, and its modules can be imported with dots, like `plant_pal.watering`. `pyproject.toml` describes the whole project for installers.

? Why give each project its own virtual environment?
- It makes Python code run faster
- The standard library only works inside one
+ Each project gets its own installed packages and versions, without clashing with other projects
> A virtual environment is a private set of installed packages. Project A can use one version of a library and project B another.

? What does this print?
```python
import tomllib
data = tomllib.loads('[shop]\nname = "kiln"\nsizes = [1, 2, 3]')
print(data["shop"]["sizes"][-1])
```
+ `3`
- `[1, 2, 3]`
- `'3'`
- `KeyError: 'shop'`
> The `[shop]` table becomes a nested dict, and TOML arrays become Python lists of real numbers. Index `-1` is the last item, the integer `3`.
