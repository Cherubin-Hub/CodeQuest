/**
 * Python source defining `__cq_run(code, tests_json) -> json`. Runs inside Pyodide,
 * both in the browser worker (lib/runner/runPython.ts) and in the content checker
 * (scripts/verify-content.ts), so lessons are graded the same way everywhere.
 *
 * Test semantics mirror the JavaScript runner (lib/runner/harness.ts):
 *   output   — whole printed output (trailing spaces trimmed) equals the value
 *   includes — printed output contains the value
 *   expr     — Python expression, evaluated in the learner's globals, must be truthy
 *   code     — /regex/flags must match the source
 *   nocode   — /regex/flags must NOT match the source
 *
 * A lesson's setup (optional) is Python run in the same globals just before the learner's code,
 * with its output hidden, e.g. to prepare data or script a stand-in module.
 *
 * The learner's code runs as a fresh `__main__` module (so doctest.testmod(), mock's
 * patch("__main__.name") and module __annotations__ work), and its source is registered with
 * linecache, so tracebacks show the failing line.
 *
 * Each run starts in a fresh, empty working folder, so files written by one run (open(), pathlib)
 * never leak into the next. Setup code can create the files a lesson needs. Logging is reset too
 * (root handlers and named loggers), so logging.basicConfig(stream=sys.stdout, ...) works each run.
 * Only stdout is captured: logging's default handler and warnings go to stderr and aren't shown.
 *
 * asyncio: Pyodide's own event loop can't be driven from synchronous code, so asyncio.run() is
 * replaced with one that runs on a simulated clock (like the Node runner's timers):
 * asyncio.sleep(5) finishes instantly but in the right order relative to other tasks, and
 * loop.time() reports simulated seconds. gather, create_task, TaskGroup, timeout, wait_for,
 * Queue, Semaphore, Event, as_completed and async generators/iterators all work. Sockets,
 * subprocesses and threads don't. A program that awaits something that can never happen gets a
 * clear error instead of hanging. Tests can check async functions with asyncio.run(...) in expr.
 */
export const PY_RUNNER = String.raw`
import sys, io, re, json, builtins, os, tempfile, types, linecache
import asyncio as __cq_asyncio, selectors as __cq_selectors

class _CqAsyncSelector(__cq_selectors.BaseSelector):
    # No real I/O: "waiting" for the next timer just moves the simulated clock forward.
    def __init__(self):
        self._map = {}
        self.loop = None
    def register(self, fileobj, events, data=None):
        raise OSError("Sockets, pipes and files can't be watched by asyncio in lessons.")
    def unregister(self, fileobj):
        raise KeyError(fileobj)
    def select(self, timeout=None):
        if timeout is None:
            raise RuntimeError("Your async code is waiting forever: nothing else is scheduled to run.")
        if timeout > 0:
            self.loop._cq_now += timeout
        return []
    def close(self):
        pass
    def get_map(self):
        return self._map

class _CqAsyncLoop(__cq_asyncio.SelectorEventLoop):
    def __init__(self):
        self._cq_now = 0.0
        selector = _CqAsyncSelector()
        super().__init__(selector)
        selector.loop = self
    def _make_self_pipe(self):
        pass
    def _close_self_pipe(self):
        pass
    def _write_to_self(self):
        pass
    def time(self):
        return self._cq_now

def __cq_asyncio_run(main, *, debug=None, loop_factory=None):
    # Pyodide registers its browser loop as "running"; hide it while our loop runs.
    outer = __cq_asyncio.events._get_running_loop()
    __cq_asyncio.events._set_running_loop(None)
    try:
        with __cq_asyncio.Runner(debug=debug, loop_factory=loop_factory or _CqAsyncLoop) as runner:
            return runner.run(main)
    finally:
        __cq_asyncio.events._set_running_loop(outer)

__cq_asyncio.run = __cq_asyncio_run

def __cq_regex(value):
    m = re.match(r"^/(.*)/([a-z]*)$", value, re.S)
    if not m:
        return re.compile(value)
    flags = 0
    for f in m.group(2):
        flags |= {"i": re.I, "m": re.M, "s": re.S}.get(f, 0)
    return re.compile(m.group(1), flags)

def __cq_no_input(*args, **kwargs):
    raise RuntimeError("input() isn't available in lessons. Use the values given in the code.")

def __cq_error(e):
    return type(e).__name__ + ": " + str(e)

# Built-in stand-in modules (see lib/runner/pyModules.ts), imported on demand like real
# packages. Each run gets fresh copies, so state never leaks from one run to the next.
import importlib.abc, importlib.util
_cq_module_sources = {}

class __CqModuleFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, name, path=None, target=None):
        if name not in _cq_module_sources:
            return None
        is_pkg = any(k.startswith(name + ".") for k in _cq_module_sources)
        return importlib.util.spec_from_loader(name, self, is_package=is_pkg)
    def create_module(self, spec):
        return None
    def exec_module(self, module):
        exec(compile(_cq_module_sources[module.__name__], "<" + module.__name__ + ">", "exec"), module.__dict__)

sys.meta_path.insert(0, __CqModuleFinder())

def __cq_define_modules(modules_json):
    _cq_module_sources.update(json.loads(modules_json))

def __cq_run(code, tests_json, setup=""):
    # The learner's code runs as the real __main__ module (doctest.testmod(), patch("__main__.x"),
    # module __annotations__ and pickle all expect that); the interpreter's own __main__ comes back after.
    real_main = sys.modules.get("__main__")
    try:
        return __cq_run_main(code, tests_json, setup)
    finally:
        sys.modules["__main__"] = real_main

def __cq_run_main(code, tests_json, setup):
    tests = json.loads(tests_json)
    for _name in list(sys.modules):
        if _name in _cq_module_sources:
            del sys.modules[_name]
    os.chdir(tempfile.mkdtemp(prefix="lesson-"))
    if "logging" in sys.modules:
        # Handlers from an earlier run would still point at that run's output buffer.
        _lg = sys.modules["logging"]
        _lg.root.handlers.clear()
        _lg.root.setLevel(_lg.WARNING)
        _lg.Logger.manager.loggerDict.clear()
    buf = io.StringIO()
    main_module = types.ModuleType("__main__")
    main_module.__builtins__ = builtins
    sys.modules["__main__"] = main_module
    g = main_module.__dict__
    # Let tracebacks (traceback, logging.exception) show the learner's source lines.
    linecache.cache["main.py"] = (len(code), None, code.splitlines(True), "main.py")
    real_stdout, real_input = sys.stdout, builtins.input
    sys.stdout = buf
    builtins.input = __cq_no_input
    error = None
    try:
        if setup.strip():
            exec(compile(setup, "setup.py", "exec"), g)
            buf.seek(0)
            buf.truncate()
        exec(compile(code, "main.py", "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        line = None
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "main.py":
                line = tb.tb_lineno
            tb = tb.tb_next
        if isinstance(e, SyntaxError):
            error = type(e).__name__ + ": " + str(e.msg) + (" (line %d)" % e.lineno if e.lineno else "")
        else:
            error = __cq_error(e) + (" (line %d)" % line if line else "")
    finally:
        sys.stdout = real_stdout

    printed = buf.getvalue()
    out = "\n".join(l.rstrip() for l in printed.split("\n")).strip()

    results = []
    for t in tests:
        kind, name, value = t["type"], t["name"], t["value"]
        if kind == "code":
            results.append({"name": name, "passed": bool(__cq_regex(value).search(code))})
            continue
        if kind == "nocode":
            results.append({"name": name, "passed": not __cq_regex(value).search(code)})
            continue
        if error:
            results.append({"name": name, "passed": False, "message": "Your code raised an error"})
            continue
        if kind == "expr":
            sys.stdout = io.StringIO()
            try:
                results.append({"name": name, "passed": bool(eval(value, g))})
            except BaseException as e:
                results.append({"name": name, "passed": False, "message": __cq_error(e)})
            finally:
                sys.stdout = real_stdout
            continue
        expected = value.replace("\\n", "\n").strip()
        if kind == "output":
            ok = out == expected
            results.append({"name": name, "passed": ok, "message": None if ok else "Expected output:\n" + expected})
        elif kind == "includes":
            results.append({"name": name, "passed": expected in out})
        else:
            results.append({"name": name, "passed": False, "message": "Unknown test type"})

    builtins.input = real_input
    logs = printed.rstrip("\n").split("\n") if printed else []
    return json.dumps({"logs": logs, "error": error, "results": results})
`;
