import { PYSPARK_MODULES } from "./pysparkShim.ts";
import { ANTHROPIC_MODULES } from "./anthropicShim.ts";

/**
 * Pure-Python stand-ins for packages that can't run offline in Pyodide, keyed by module name
 * ("pyspark", "pyspark.sql", ...). Lesson code imports them like the real packages.
 */
export const PY_MODULES: Record<string, string> = { ...PYSPARK_MODULES, ...ANTHROPIC_MODULES };

/** Python that registers PY_MODULES with the runner. Run it after PY_RUNNER. */
export function pyModulesSetup(): string {
  return `__cq_define_modules(${JSON.stringify(JSON.stringify(PY_MODULES))})`;
}
