import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { LUA_RUNNER } from "./luaHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Lua lesson inside a sandboxed Web Worker. */
export function runLua(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.lua);
  const fixtures = setup.trim() ? splitFiles(setup, "models.lua") : [];
  return runWorkerSandbox("lua", LUA_RUNNER, "__cq_lua_run", [...learner, ...fixtures], code, tests);
}
