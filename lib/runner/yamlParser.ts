/**
 * Minimal, dependency-free multi-document YAML parser for Docker Compose and Kubernetes lessons.
 * Kept as a String.raw ES5 source string so it embeds cleanly inside sandboxed Web Workers.
 * Do not use backticks or dollar-brace inside YAML_PARSER_SOURCE.
 */
export const YAML_PARSER_SOURCE = String.raw`
function __cq_parse_yaml_docs(input) {
  var text = String(input || "").replace(/\r\n/g, "\n");
  var lines = text.split("\n");
  var rawDocs = [];
  var cur = [];
  var blockIndent = -1;
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var trim = line.trim();
    if (blockIndent >= 0) {
      var ind = line.search(/\S/);
      if (trim === "" || ind > blockIndent) {
        cur.push(line);
        continue;
      }
      blockIndent = -1;
    }
    if (/^---\s*(?:#.*)?$/.test(trim)) {
      if (cur.some(function (l) { var t = l.trim(); return t && t.charAt(0) !== "#"; })) rawDocs.push(cur);
      cur = [];
      continue;
    }
    if (/^\.\.\.\s*(?:#.*)?$/.test(trim)) {
      if (cur.some(function (l) { var t = l.trim(); return t && t.charAt(0) !== "#"; })) rawDocs.push(cur);
      cur = [];
      continue;
    }
    if (/:\s*[|>][-+]?\s*(?:#.*)?$/.test(line) || /^-\s*[|>][-+]?\s*(?:#.*)?$/.test(trim)) {
      var mInd = line.search(/\S/);
      if (mInd >= 0) blockIndent = mInd;
    }
    cur.push(line);
  }
  if (cur.some(function (l) { var t = l.trim(); return t && t.charAt(0) !== "#"; })) rawDocs.push(cur);
  if (!rawDocs.length) return { docs: [], error: null };

  function stripComment(s) {
    var inS = false, inD = false;
    for (var j = 0; j < s.length; j++) {
      var ch = s.charAt(j);
      if (ch === "'" && !inD) {
        if (inS && s.charAt(j + 1) === "'") { j++; continue; }
        inS = !inS;
      } else if (ch === '"' && !inS) {
        if (inD && s.charAt(j - 1) === "\\") continue;
        inD = !inD;
      } else if (ch === "#" && !inS && !inD && (j === 0 || /\s/.test(s.charAt(j - 1)))) {
        return s.slice(0, j).replace(/\s+$/, "");
      }
    }
    return s.replace(/\s+$/, "");
  }

  function splitUnquoted(s, sep) {
    var parts = [], buf = "", inS = false, inD = false, depth = 0;
    for (var j = 0; j < s.length; j++) {
      var ch = s.charAt(j);
      if (ch === "'" && !inD) {
        inS = !inS;
      } else if (ch === '"' && !inS && s.charAt(j - 1) !== "\\") {
        inD = !inD;
      } else if (!inS && !inD) {
        if (ch === "[" || ch === "{") depth++;
        else if (ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
        else if (depth === 0 && ch === sep) {
          parts.push(buf);
          buf = "";
          continue;
        }
      }
      buf += ch;
    }
    if (buf.trim() !== "" || parts.length) parts.push(buf);
    return parts;
  }

  function findColon(s) {
    var inS = false, inD = false, depth = 0;
    for (var j = 0; j < s.length; j++) {
      var ch = s.charAt(j);
      if (ch === "'" && !inD) {
        if (inS && s.charAt(j + 1) === "'") { j++; continue; }
        inS = !inS;
      } else if (ch === '"' && !inS) {
        if (inD && s.charAt(j - 1) === "\\") continue;
        inD = !inD;
      } else if (!inS && !inD) {
        if (ch === "[" || ch === "{") depth++;
        else if (ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
        else if (depth === 0 && ch === ":" && (j + 1 === s.length || /\s/.test(s.charAt(j + 1)))) return j;
      }
    }
    return -1;
  }

  function unquote(s) {
    if (s.length >= 2 && s.charAt(0) === '"' && s.charAt(s.length - 1) === '"') {
      try { return JSON.parse(s); } catch (e) { return s.slice(1, -1).replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\"); }
    }
    if (s.length >= 2 && s.charAt(0) === "'" && s.charAt(s.length - 1) === "'") {
      return s.slice(1, -1).replace(/''/g, "'");
    }
    return s;
  }

  function parseScalar(raw) {
    var s = raw.trim();
    if (!s || s === "~" || s === "null" || s === "Null" || s === "NULL") return null;
    if (s === "true" || s === "True" || s === "TRUE") return true;
    if (s === "false" || s === "False" || s === "FALSE") return false;
    if ((s.charAt(0) === '"' && s.charAt(s.length - 1) === '"') || (s.charAt(0) === "'" && s.charAt(s.length - 1) === "'")) {
      return unquote(s);
    }
    if (s.charAt(0) === "[" && s.charAt(s.length - 1) === "]") {
      var inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return splitUnquoted(inner, ",").map(parseScalar);
    }
    if (s.charAt(0) === "{" && s.charAt(s.length - 1) === "}") {
      var innerObj = s.slice(1, -1).trim();
      var out = {};
      if (!innerObj) return out;
      splitUnquoted(innerObj, ",").forEach(function (entry) {
        var idx = findColon(entry);
        if (idx < 0) throw new Error("Invalid flow mapping entry: " + entry);
        var k = unquote(entry.slice(0, idx).trim());
        out[k] = parseScalar(entry.slice(idx + 1));
      });
      return out;
    }
    if (/^-?\d+$/.test(s)) return parseInt(s, 10);
    if (/^-?\d+\.\d+$/.test(s)) return parseFloat(s);
    return s;
  }

  function parseDoc(docLines) {
    var tokens = [];
    for (var i = 0; i < docLines.length; i++) {
      var rawLine = docLines[i];
      if (/\t/.test(rawLine.match(/^\s*/)[0])) {
        throw new Error("YAML indentation error on line " + (i + 1) + ": tabs are not allowed for indentation");
      }
      var clean = stripComment(rawLine);
      if (!clean.trim()) continue;
      var indent = clean.search(/\S/);
      tokens.push({ lineNo: i + 1, indent: indent, text: clean.slice(indent), raw: rawLine });
    }
    if (!tokens.length) return null;

    var pos = 0;
    function readBlockScalar(parentIndent, header) {
      var folded = header.charAt(0) === ">";
      var chomp = header.indexOf("-") !== -1 ? "strip" : header.indexOf("+") !== -1 ? "keep" : "clip";
      var rawLines = [];
      var baseLineIdx = tokens[pos - 1].lineNo; // 1-based in docLines
      var contentIndent = -1;
      var k = baseLineIdx;
      while (k < docLines.length) {
        var ln = docLines[k];
        if (ln.trim() === "") {
          rawLines.push("");
          k++;
          continue;
        }
        var ind = ln.search(/\S/);
        if (ind <= parentIndent) break;
        if (contentIndent < 0) contentIndent = ind;
        rawLines.push(ln.slice(Math.min(contentIndent, ln.length)));
        k++;
      }
      // Advance pos past consumed tokens whose lineNo <= k
      while (pos < tokens.length && tokens[pos].lineNo <= k) pos++;
      while (chomp !== "keep" && rawLines.length && rawLines[rawLines.length - 1] === "") rawLines.pop();
      var joined = folded ? rawLines.map(function (r) { return r === "" ? "\n" : r; }).join(" ").replace(/ \n /g, "\n\n") : rawLines.join("\n");
      return chomp === "strip" ? joined : joined + "\n";
    }

    function parseNode(minIndent) {
      if (pos >= tokens.length) return null;
      var first = tokens[pos];
      if (first.indent < minIndent) return null;
      if (first.text === "-" || first.text.slice(0, 2) === "- ") {
        return parseSeq(first.indent);
      }
      if (findColon(first.text) >= 0) {
        return parseMap(first.indent);
      }
      pos++;
      return parseScalar(first.text);
    }

    function parseSeq(seqIndent) {
      var arr = [];
      while (pos < tokens.length) {
        var tk = tokens[pos];
        if (tk.indent < seqIndent) break;
        if (tk.indent > seqIndent) throw new Error("Unexpected indentation near line " + tk.lineNo + ": " + tk.text);
        if (!(tk.text === "-" || tk.text.slice(0, 2) === "- ")) break;
        var rest = tk.text.slice(1).trim();
        pos++;
        if (!rest) {
          if (pos < tokens.length && tokens[pos].indent > seqIndent) {
            arr.push(parseNode(seqIndent + 1));
          } else {
            arr.push(null);
          }
        } else if (/^[|>][-+]?$/.test(rest)) {
          arr.push(readBlockScalar(seqIndent, rest));
        } else if (findColon(rest) >= 0) {
          // Sequence item starting an inline map entry: "- name: web" followed by keys at indent >= seqIndent + 2
          var itemIndent = seqIndent + 2;
          var obj = parseMapEntries(itemIndent, rest, tk.lineNo);
          arr.push(obj);
        } else {
          arr.push(parseScalar(rest));
        }
      }
      return arr;
    }

    function parseMapEntries(mapIndent, firstRest, firstLineNo) {
      var obj = {};
      function handleEntry(text, entryIndent, lineNo) {
        var ci = findColon(text);
        if (ci < 0) throw new Error("Expected key: value near line " + lineNo + ": " + text);
        var key = unquote(text.slice(0, ci).trim());
        var valStr = text.slice(ci + 1).trim();
        if (!valStr) {
          if (pos < tokens.length && (tokens[pos].indent > entryIndent || (tokens[pos].indent === entryIndent && (tokens[pos].text === "-" || tokens[pos].text.slice(0, 2) === "- ")))) {
            obj[key] = parseNode(entryIndent);
          } else {
            obj[key] = null;
          }
        } else if (/^[|>][-+]?$/.test(valStr)) {
          obj[key] = readBlockScalar(entryIndent, valStr);
        } else {
          obj[key] = parseScalar(valStr);
        }
      }
      if (firstRest !== null) {
        handleEntry(firstRest, seqItemIndentFrom(firstRest, mapIndent), firstLineNo);
      }
      while (pos < tokens.length) {
        var tk = tokens[pos];
        if (tk.indent < mapIndent) break;
        if (tk.indent > mapIndent) throw new Error("Unexpected indentation near line " + tk.lineNo + ": " + tk.text);
        if (tk.text === "-" || tk.text.slice(0, 2) === "- ") break;
        pos++;
        handleEntry(tk.text, tk.indent, tk.lineNo);
      }
      return obj;
    }

    function seqItemIndentFrom(rest, fallback) {
      // For "- key: val" the parent seq indent is fallback - 2; nested block keys can align with key (fallback) or further
      return fallback - 1;
    }

    function parseMap(mapIndent) {
      return parseMapEntries(mapIndent, null, tokens[pos].lineNo);
    }

    return parseNode(0);
  }

  var docs = [];
  for (var d = 0; d < rawDocs.length; d++) {
    try {
      var parsed = parseDoc(rawDocs[d]);
      if (parsed !== null && parsed !== undefined) docs.push(parsed);
    } catch (e) {
      return { docs: docs, error: e && e.message ? e.message : String(e) };
    }
  }
  return { docs: docs, error: null };
}

function __cq_parse_yaml(input) {
  var r = __cq_parse_yaml_docs(input);
  if (r.error) return { doc: null, error: r.error };
  return { doc: r.docs.length ? r.docs[0] : null, error: null };
}
`;
