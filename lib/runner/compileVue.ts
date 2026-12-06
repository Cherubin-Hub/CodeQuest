// Prepares a Vue lesson (.vue SFCs + .js/.ts modules) for VUE_RUNNER.
// Shared by the browser (ReactPreview) and the content checker (scripts/verify-content.ts).
// Only erasable TypeScript syntax here so Node can import it directly.
import { transform } from "sucrase";
import { splitFiles, DEFAULT_FILE, type VirtualFile } from "./files.ts";

export type VueFile = VirtualFile & {
  compiled?: string;
  error?: string;
  learner: boolean;
  isSfc?: boolean;
  template?: string;
  styles?: string[];
  scoped?: boolean;
};

/** Finds a top-level <tag ...>...</tag> block, respecting nested tags of the same name. */
function extractBlock(src: string, tagName: string): { attrs: string; content: string } | null {
  const openRe = new RegExp(`<${tagName}(\\b[^>]*)>`, "i");
  const m = openRe.exec(src);
  if (!m) return null;
  const attrs = m[1] || "";
  const pos = m.index + m[0].length;
  let depth = 1;
  const tagRe = new RegExp(`<(\\/?)${tagName}\\b[^>]*>`, "gi");
  tagRe.lastIndex = pos;
  let tm: RegExpExecArray | null;
  while ((tm = tagRe.exec(src))) {
    const isClose = tm[1] === "/";
    const selfClose = !isClose && tm[0].endsWith("/>");
    if (isClose) depth--;
    else if (!selfClose) depth++;
    if (depth === 0) {
      return { attrs, content: src.slice(pos, tm.index) };
    }
  }
  return null;
}

function extractAllBlocks(src: string, tagName: string): { attrs: string; content: string }[] {
  const out: { attrs: string; content: string }[] = [];
  let rest = src;
  const openRe = new RegExp(`<${tagName}(\\b[^>]*)>`, "i");
  const closeStr = `</${tagName}>`;
  while (true) {
    const m = openRe.exec(rest);
    if (!m) break;
    const start = m.index + m[0].length;
    const end = rest.toLowerCase().indexOf(closeStr, start);
    if (end === -1) break;
    out.push({ attrs: m[1] || "", content: rest.slice(start, end) });
    rest = rest.slice(end + closeStr.length);
  }
  return out;
}

function extractTypeKeys(typeArg: string): string[] {
  const keys: string[] = [];
  const inner = typeArg.trim().replace(/^\{|\}$/g, "");
  for (const part of inner.split(/[;\n,]/)) {
    const m = /^\s*([A-Za-z_$][\w$]*)\??\s*:/.exec(part);
    if (m) keys.push(m[1]);
  }
  return keys;
}

function stripMacroGenerics(code: string, macro: string): { code: string; extractedKeys: string[] } {
  const keys: string[] = [];
  let out = "";
  let i = 0;
  while (i < code.length) {
    const idx = code.indexOf(macro, i);
    if (idx === -1) { out += code.slice(i); break; }
    out += code.slice(i, idx);
    let p = idx + macro.length;
    while (p < code.length && /\s/.test(code[p])) p++;
    if (code[p] === "<") {
      let depth = 1;
      const start = p + 1;
      p++;
      while (p < code.length && depth > 0) {
        if (code[p] === "<") depth++;
        else if (code[p] === ">") depth--;
        p++;
      }
      const genericStr = code.slice(start, p - 1);
      keys.push(...extractTypeKeys(genericStr));
      while (p < code.length && /\s/.test(code[p])) p++;
      if (code[p] === "(" && code[p + 1] === ")") {
        if (macro === "defineProps" && keys.length) {
          out += `${macro}(${JSON.stringify(keys)})`;
          p += 2;
        } else if (macro === "defineEmits" && keys.length) {
          out += `${macro}(${JSON.stringify(keys)})`;
          p += 2;
        } else {
          out += `${macro}()`;
          p += 2;
        }
        i = p;
        continue;
      }
      out += macro;
      i = p;
    } else {
      out += macro;
      i = idx + macro.length;
    }
  }
  return { code: out, extractedKeys: keys };
}

function findTopLevelBindings(body: string): { name: string; writable: boolean }[] {
  const seen = new Map<string, boolean>();
  const add = (n: string, writable: boolean) => {
    if (!n || !/^[A-Za-z_$][\w$]*$/.test(n)) return;
    if (!seen.has(n)) seen.set(n, writable);
  };
  // Strip comments and strings while tracking brace/paren depth 0
  let i = 0;
  let depth = 0;
  let top = "";
  while (i < body.length) {
    const ch = body[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      top += " ";
      i++;
      while (i < body.length) {
        if (body[i] === "\\") { i += 2; continue; }
        if (body[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (ch === "/" && body[i + 1] === "/") {
      while (i < body.length && body[i] !== "\n") i++;
      continue;
    }
    if (ch === "/" && body[i + 1] === "*") {
      const end = body.indexOf("*/", i + 2);
      i = end === -1 ? body.length : end + 2;
      continue;
    }
    if (ch === "{" || ch === "(" || ch === "[") depth++;
    else if (ch === "}" || ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0) top += ch;
    if (depth === 1 && ch === "{" && /\b(const|let|var)\s*$/.test(top)) {
      // Capture simple object destructuring names at depth 0: const { a, b: c } = ...
      const close = body.indexOf("}", i);
      if (close !== -1) {
        const inner = body.slice(i + 1, close);
        const isWritable = /\b(let|var)\s*$/.test(top);
        for (const seg of inner.split(",")) {
          const clean = seg.split("=")[0].trim();
          const alias = clean.includes(":") ? clean.split(":")[1].trim() : clean;
          add(alias.replace(/^\.\.\./, "").trim(), isWritable);
        }
      }
    }
    if (depth === 1 && ch === "[" && /\b(const|let|var)\s*$/.test(top)) {
      const close = body.indexOf("]", i);
      if (close !== -1) {
        const inner = body.slice(i + 1, close);
        const isWritable = /\b(let|var)\s*$/.test(top);
        for (const seg of inner.split(",")) {
          add(seg.split("=")[0].replace(/^\.\.\./, "").trim(), isWritable);
        }
      }
    }
    i++;
  }
  const declRe = /(?:^|[;\n])\s*(?:export\s+)?(?:async\s+)?(?:(const|let|var)\s+([A-Za-z_$][\w$]*)|(function|class)\s+([A-Za-z_$][\w$]*))/g;
  let dm: RegExpExecArray | null;
  while ((dm = declRe.exec(top))) {
    if (dm[2]) add(dm[2], dm[1] === "let" || dm[1] === "var");
    if (dm[4]) add(dm[4], false);
  }
  return Array.from(seen.entries()).map(([name, writable]) => ({ name, writable }));
}

function parseImportNames(importLine: string): string[] {
  if (/^\s*import\s+type\b/.test(importLine)) return [];
  const names: string[] = [];
  const m = /^\s*import\s+([\s\S]+?)\s+from\s+["'][^"']+["']/.exec(importLine);
  if (!m) return names;
  let clause = m[1].trim();
  const nsMatch = /\*\s+as\s+([A-Za-z_$][\w$]*)/.exec(clause);
  if (nsMatch) names.push(nsMatch[1]);
  const braceMatch = /\{([^}]*)\}/.exec(clause);
  if (braceMatch) {
    for (const part of braceMatch[1].split(",")) {
      const clean = part.replace(/^\s*type\s+/, "").trim();
      if (!clean) continue;
      const asMatch = /as\s+([A-Za-z_$][\w$]*)$/.exec(clean);
      names.push(asMatch ? asMatch[1] : clean);
    }
    clause = clause.replace(braceMatch[0], "");
  }
  const defMatch = /^([A-Za-z_$][\w$]*)/.exec(clause.replace(/,/g, "").trim());
  if (defMatch) names.push(defMatch[1]);
  return names;
}

function extractBalancedCall(code: string, fnName: string): { fullStart: number; fullEnd: number; args: string } | null {
  const re = new RegExp(`\\b${fnName}\\s*\\(`);
  const m = re.exec(code);
  if (!m) return null;
  let p = m.index + m[0].length;
  let depth = 1;
  let q: string | null = null;
  const argsStart = p;
  while (p < code.length && depth > 0) {
    const ch = code[p];
    if (q) {
      if (ch === "\\") { p += 2; continue; }
      if (ch === q) q = null;
      p++;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") { q = ch; p++; continue; }
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    p++;
  }
  return depth === 0 ? { fullStart: m.index, fullEnd: p, args: code.slice(argsStart, p - 1) } : null;
}

function replaceBalancedCall(code: string, fnName: string, replacement: string): string {
  let cur = code;
  let hit: ReturnType<typeof extractBalancedCall>;
  while ((hit = extractBalancedCall(cur, fnName))) {
    cur = cur.slice(0, hit.fullStart) + replacement + cur.slice(hit.fullEnd);
  }
  return cur;
}

function compileSfc(file: VirtualFile & { learner: boolean }): VueFile {
  const raw = file.content;
  const tplBlock = extractBlock(raw, "template");
  const scriptBlocks = extractAllBlocks(raw, "script");
  const styleBlocks = extractAllBlocks(raw, "style");

  const styles = styleBlocks.map((s) => s.content);
  const scoped = styleBlocks.some((s) => /\bscoped\b/i.test(s.attrs));
  const template = tplBlock ? tplBlock.content : "";

  const setupScript = scriptBlocks.find((s) => /\bsetup\b/i.test(s.attrs));
  const normalScript = scriptBlocks.find((s) => !/\bsetup\b/i.test(s.attrs));

  try {
    if (setupScript) {
      let body = setupScript.content;
      const importLines: string[] = [];
      const importedNames: string[] = [];
      // Extract static import statements
      body = body.replace(/^\s*import\s+(?:[\s\S]*?from\s+["'][^"']+["']|["'][^"']+["'])\s*;?/gm, (line) => {
        importLines.push(line.trim());
        importedNames.push(...parseImportNames(line));
        return "";
      });

      const p1 = stripMacroGenerics(body, "defineProps");
      const p2 = stripMacroGenerics(p1.code, "defineEmits");
      const p3 = stripMacroGenerics(p2.code, "defineModel");
      body = p3.code;

      // Capture props definition arg if passed (defineProps([...]) or defineProps({...}))
      let propsDefExpr = "null";
      const withDefMatch = extractBalancedCall(body, "withDefaults");
      const propsCall = extractBalancedCall(body, "defineProps");
      if (propsCall && propsCall.args.trim()) {
        propsDefExpr = propsCall.args.trim();
      } else if (p1.extractedKeys.length) {
        propsDefExpr = JSON.stringify(p1.extractedKeys);
      }

      // Rewrite compiler macros inside setup body
      if (withDefMatch) {
        const inner = replaceBalancedCall(withDefMatch.args, "defineProps", "__props");
        body = body.slice(0, withDefMatch.fullStart) + `__cq_withDefaults(${inner})` + body.slice(withDefMatch.fullEnd);
      }
      body = replaceBalancedCall(body, "defineProps", "__props");
      body = replaceBalancedCall(body, "defineEmits", "__ctx.emit");
      body = body
        .replace(/\bdefineModel\s*\(/g, "__cq_defineModel(__props, __ctx, ")
        .replace(/\bdefineExpose\s*\(/g, "__ctx.expose(");

      const bindings = findTopLevelBindings(body);
      const returnEntries: string[] = [];
      for (const imp of importedNames) {
        returnEntries.push(`${imp}: typeof ${imp} !== "undefined" ? ${imp} : undefined`);
      }
      for (const b of bindings) {
        if (b.writable) {
          returnEntries.push(`get ${b.name}() { return ${b.name}; }, set ${b.name}(__v) { ${b.name} = __v; }`);
        } else {
          returnEntries.push(`get ${b.name}() { return ${b.name}; }`);
        }
      }

      const ownKeys = JSON.stringify([...bindings.map((b) => b.name), ...importedNames]);
      const wrapped = `
${importLines.join("\n")}
const __cq_comp = {
  props: ${propsDefExpr},
  setup(__props, __ctx) {
${body}
    const __out = { ${returnEntries.join(", ")} };
    for (const __k of Object.keys(__props)) {
      if (!${ownKeys}.includes(__k)) {
        Object.defineProperty(__out, __k, { enumerable: true, get: () => __props[__k] });
      }
    }
    return __out;
  }
};
export default __cq_comp;
`;
      const { code: compiled } = transform(wrapped, {
        transforms: ["typescript", "imports"],
        production: true,
        filePath: file.name,
      });
      return { ...file, isSfc: true, template, styles, scoped, compiled };
    }

    if (normalScript) {
      const { code: compiled } = transform(normalScript.content, {
        transforms: ["typescript", "imports"],
        production: true,
        filePath: file.name,
      });
      return { ...file, isSfc: true, template, styles, scoped, compiled };
    }

    return {
      ...file,
      isSfc: true,
      template,
      styles,
      scoped,
      compiled: `"use strict"; exports.__esModule = true; exports.default = {};`,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      ...file,
      isSfc: true,
      template,
      styles,
      scoped,
      error: `SyntaxError in ${file.name}: ${msg.replace(/^Error transforming [^:]+: /, "").replace(/\((\d+):(\d+)\)\s*$/, "(line $1, column $2)")}`,
    };
  }
}

export function compileVue(code: string, setup = ""): VueFile[] {
  const def = DEFAULT_FILE.vue;
  const learner = splitFiles(code, def).map((f) => ({ ...f, learner: true }));
  const fixtures = setup.trim() ? splitFiles(setup, "data.txt").map((f) => ({ ...f, learner: false })) : [];
  return [...learner, ...fixtures].map((f): VueFile => {
    if (/\.vue$/.test(f.name)) return compileSfc(f);
    if (/\.(c|m)?(j|t)s$/.test(f.name)) {
      try {
        const { code: compiled } = transform(f.content, {
          transforms: [...(/\.ts$/.test(f.name) ? (["typescript"] as const) : []), "imports" as const],
          production: true,
          filePath: f.name,
        });
        return { ...f, compiled };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return { ...f, error: `SyntaxError in ${f.name}: ${msg.replace(/^Error transforming [^:]+: /, "").replace(/\((\d+):(\d+)\)\s*$/, "(line $1, column $2)")}` };
      }
    }
    return f;
  });
}
