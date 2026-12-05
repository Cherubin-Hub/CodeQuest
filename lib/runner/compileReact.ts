// Turns a learner's React code (JSX + ES imports) into plain JavaScript the runner can
// execute. Shared by the browser (lib/runner/reactSandbox.ts) and the content checker.
// Only erasable TypeScript syntax here so Node can import it directly.
import { transform } from "sucrase";

export type Compiled = { code: string; error: string | null };

export function compileReact(source: string): Compiled {
  try {
    const { code } = transform(source, { transforms: ["jsx", "imports"], production: true });
    return { code, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const pretty = msg.replace(/\((\d+):(\d+)\)\s*$/, "(line $1, column $2)");
    return { code: "", error: `SyntaxError: ${pretty}` };
  }
}
