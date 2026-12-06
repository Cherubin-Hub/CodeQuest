import { SWIFT_ENGINE_SOURCE } from "./swiftEngine.ts";

/**
 * Zero-network SwiftUI DSL, @State/@Binding reactivity, modifier chain, and NavigationStack renderer.
 * Shared by the preview iframe (lib/runner/swiftuiSandbox.ts) and scripts/verify-content.ts.
 *
 *   __cq_swiftui_run(env, files, source, tests) -> Promise<{ logs, error, results, start, unmount }>
 */
export const SWIFTUI_RUNNER =
  SWIFT_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_swiftui_run(env, inputFiles, source, tests) {
  var doc = env.document;
  var root = doc.getElementById("root");
  var initialLogs = [];
  var sink = null;
  var stateStore = {}; // pathKey -> { propName: val }
  var navStack = []; // [{ title, renderFn }]
  var activeSheet = null;
  var currentVm = null;
  var rootEntry = null;
  var alive = true;

  function toRegex(s) {
    var m = /^\/(.*)\/([a-z]*)$/.exec(s);
    return m ? new RegExp(m[1], m[2]) : new RegExp(s);
  }
  function errmsg(e) { return (e && e.name && e.name !== "Error" ? e.name + ": " : "") + (e && e.message ? e.message : String(e)); }
  function logLine(msg) {
    var line = String(msg);
    if (sink) sink.push(line);
    else initialLogs.push(line);
  }

  var COLOR_MAP = {
    blue: "#007aff", red: "#ff3b30", green: "#34c759", orange: "#ff9500", yellow: "#ffcc00",
    purple: "#af52de", pink: "#ff2d55", indigo: "#5856d6", teal: "#5ac8fa", mint: "#00c7be",
    gray: "#8e8e93", grey: "#8e8e93", black: "#111827", white: "#ffffff", primary: "#111827",
    secondary: "#6b7280", accentColor: "#007aff", clear: "transparent",
  };
  var SF_SYMBOLS = {
    "plus": "+", "plus.circle": "⊕", "plus.circle.fill": "⊕", "minus": "−", "trash": "🗑",
    "trash.fill": "🗑", "star": "☆", "star.fill": "★", "heart": "♡", "heart.fill": "♥",
    "checkmark": "✓", "checkmark.circle": "✓", "checkmark.circle.fill": "✓", "xmark": "✕",
    "gear": "⚙", "gearshape": "⚙", "person": "👤", "person.fill": "👤", "house": "🏠",
    "house.fill": "🏠", "magnifyingglass": "🔍", "bell": "🔔", "envelope": "✉", "cart": "🛒",
    "chevron.right": "›", "chevron.left": "‹", "arrow.right": "→", "bolt.fill": "⚡", "flame.fill": "🔥",
  };

  function resolveColor(v) {
    if (!v) return null;
    if (typeof v === "string") return COLOR_MAP[v] || v;
    if (v.__swiftImplicitMember) return COLOR_MAP[v.name] || v.name;
    if (v.__swiftColor) return v.hex;
    return null;
  }

  function resolveSymbol(name) {
    return SF_SYMBOLS[name] || ("[" + name + "]");
  }

  function wrapViewNode(kind, props) {
    var node = {
      __swiftuiView: true,
      kind: kind,
      props: props || {},
      modifiers: [],
    };
    var MODS = [
      "font", "foregroundStyle", "foregroundColor", "padding", "background", "cornerRadius",
      "clipShape", "frame", "border", "opacity", "shadow", "bold", "italic",
      "navigationTitle", "toolbar", "buttonStyle", "listStyle", "tint", "sheet", "alert",
      "multilineTextAlignment", "lineLimit"
    ];
    MODS.forEach(function (m) {
      node[m] = function (ca) {
        var cloned = wrapViewNode(node.kind, node.props);
        cloned.modifiers = node.modifiers.concat([{ name: m, pos: ca.pos || [], named: ca.named || {} }]);
        return cloned;
      };
    });
    return node;
  }

  function applyModifiersToElement(el, mods, pathKey) {
    var navTitle = null;
    for (var i = 0; i < mods.length; i++) {
      var m = mods[i];
      var n = m.name, pos = m.pos, named = m.named;
      if (n === "navigationTitle") {
        navTitle = pos[0] || "";
      } else if (n === "bold") {
        el.style.fontWeight = "700";
      } else if (n === "italic") {
        el.style.fontStyle = "italic";
      } else if (n === "font") {
        var f = pos[0];
        var fn = f && f.__swiftImplicitMember ? f.name : (f && f.name) || String(f || "");
        if (fn === "largeTitle") { el.style.fontSize = "26px"; el.style.fontWeight = "800"; }
        else if (fn === "title") { el.style.fontSize = "21px"; el.style.fontWeight = "700"; }
        else if (fn === "title2") { el.style.fontSize = "18px"; el.style.fontWeight = "700"; }
        else if (fn === "title3" || fn === "headline") { el.style.fontSize = "16px"; el.style.fontWeight = "600"; }
        else if (fn === "subheadline" || fn === "callout") { el.style.fontSize = "14px"; }
        else if (fn === "caption" || fn === "footnote") { el.style.fontSize = "12px"; }
        if (f && f.__systemSize) el.style.fontSize = f.__systemSize + "px";
        if (f && f.__systemWeight) el.style.fontWeight = f.__systemWeight;
      } else if (n === "foregroundStyle" || n === "foregroundColor" || n === "tint") {
        var col = resolveColor(pos[0]);
        if (col) el.style.color = col;
      } else if (n === "padding") {
        var amt = typeof pos[0] === "number" ? pos[0] : (typeof pos[1] === "number" ? pos[1] : 12);
        var edge = pos[0] && pos[0].__swiftImplicitMember ? pos[0].name : null;
        if (edge === "horizontal") el.style.paddingLeft = el.style.paddingRight = amt + "px";
        else if (edge === "vertical") el.style.paddingTop = el.style.paddingBottom = amt + "px";
        else el.style.padding = amt + "px";
      } else if (n === "background") {
        var bg = resolveColor(pos[0]);
        if (bg) el.style.background = bg;
      } else if (n === "cornerRadius") {
        el.style.borderRadius = (pos[0] || 8) + "px";
      } else if (n === "clipShape") {
        var sh = pos[0];
        if (sh && sh.__radius) el.style.borderRadius = sh.__radius + "px";
        else el.style.borderRadius = "999px";
      } else if (n === "frame") {
        if (named.width) el.style.width = named.width + "px";
        if (named.height) el.style.height = named.height + "px";
        if (named.maxWidth === "infinity" || (named.maxWidth && named.maxWidth.__infinity)) el.style.width = "100%";
      } else if (n === "border") {
        var bc = resolveColor(pos[0]) || "#cbd5e1";
        el.style.border = (named.width || 1) + "px solid " + bc;
      } else if (n === "opacity") {
        el.style.opacity = String(pos[0] !== undefined ? pos[0] : 1);
      } else if (n === "shadow") {
        el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.12)";
      } else if (n === "buttonStyle") {
        var bs = pos[0] && pos[0].__swiftImplicitMember ? pos[0].name : "";
        if (bs === "borderedProminent") {
          el.style.background = "#007aff"; el.style.color = "#fff"; el.style.borderRadius = "8px"; el.style.padding = "8px 14px"; el.style.fontWeight = "600";
        } else if (bs === "bordered") {
          el.style.background = "#eff6ff"; el.style.color = "#007aff"; el.style.borderRadius = "8px"; el.style.padding = "7px 13px";
        }
      } else if (n === "sheet") {
        var isPres = named.isPresented;
        var showSheet = isPres && isPres.__swiftBinding ? !!isPres.get() : !!isPres;
        var sheetFn = pos[pos.length - 1];
        if (showSheet && typeof sheetFn === "function") {
          activeSheet = { fn: sheetFn, binding: isPres, pathKey: pathKey + "/sheet" };
        }
      }
    }
    return navTitle;
  }

  function ensureStateWired(inst, pathKey) {
    if (!inst || !inst.__swiftInstance || !inst._stateKeys || !inst._stateKeys.length) return;
    stateStore[pathKey] = stateStore[pathKey] || {};
    var slot = stateStore[pathKey];
    inst._stateKeys.forEach(function (k) {
      if (!(k in slot)) slot[k] = inst.fields[k];
      inst.fields[k] = {
        __swiftStateCell: true,
        get: function () { return slot[k]; },
        set: function (nv) { slot[k] = nv; }
      };
    });
  }

  async function renderView(v, pathKey, navCtx) {
    if (v === null || v === undefined) return doc.createElement("div");

    if (Array.isArray(v)) {
      var frag = doc.createDocumentFragment();
      for (var i = 0; i < v.length; i++) frag.appendChild(await renderView(v[i], pathKey + "/" + i, navCtx));
      return frag;
    }

    if (v.__swiftInstance) {
      var vp = pathKey + ":" + v.__type.name;
      ensureStateWired(v, vp);
      // Evaluate var body: some View
      var bodyVal = await currentVm.readMember(v, "body");
      return await renderView(bodyVal, vp, navCtx);
    }

    if (!v.__swiftuiView) {
      var sp = doc.createElement("span");
      sp.textContent = currentVm ? currentVm.fmtVal(v) : String(v);
      return sp;
    }

    var k = v.kind, p = v.props;
    var el;

    if (k === "Text") {
      el = doc.createElement("span");
      el.setAttribute("data-view", "Text");
      el.textContent = String(p.text !== undefined ? p.text : "");
    } else if (k === "Image") {
      el = doc.createElement("span");
      el.setAttribute("data-view", "Image");
      el.textContent = p.systemName ? resolveSymbol(p.systemName) : String(p.name || "🖼");
    } else if (k === "Label") {
      el = doc.createElement("span");
      el.setAttribute("data-view", "Label");
      el.style.cssText = "display:inline-flex;align-items:center;gap:6px;";
      el.textContent = resolveSymbol(p.systemImage || "") + " " + String(p.title || "");
    } else if (k === "Spacer") {
      el = doc.createElement("div");
      el.style.flex = "1";
    } else if (k === "Divider") {
      el = doc.createElement("hr");
      el.style.cssText = "border:0;border-top:1px solid #e5e7eb;width:100%;margin:4px 0;";
    } else if (k === "VStack" || k === "HStack" || k === "ZStack" || k === "Group") {
      el = doc.createElement("div");
      el.setAttribute("data-view", k);
      var gap = p.spacing !== undefined ? p.spacing : 8;
      if (k === "ZStack") {
        el.style.cssText = "display:grid;place-items:center;position:relative;";
      } else {
        el.style.cssText = "display:flex;flex-direction:" + (k === "HStack" ? "row" : "column") + ";gap:" + gap + "px;align-items:" + (k === "HStack" ? "center" : "stretch") + ";";
      }
      var kids = typeof p.content === "function" ? await currentVm.evalBlockViews(p.content) : [];
      for (var ki = 0; ki < kids.length; ki++) el.appendChild(await renderView(kids[ki], pathKey + "/" + ki, navCtx));
    } else if (k === "ScrollView") {
      el = doc.createElement("div");
      el.setAttribute("data-view", "ScrollView");
      el.style.cssText = "overflow:auto;display:flex;flex-direction:column;gap:8px;";
      var skids = typeof p.content === "function" ? await currentVm.evalBlockViews(p.content) : [];
      for (var ski = 0; ski < skids.length; ski++) el.appendChild(await renderView(skids[ski], pathKey + "/s" + ski, navCtx));
    } else if (k === "Section") {
      el = doc.createElement("div");
      el.setAttribute("data-view", "Section");
      el.style.cssText = "background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;";
      if (p.header) {
        var hd = doc.createElement("div");
        hd.style.cssText = "font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;";
        hd.textContent = String(p.header);
        el.appendChild(hd);
      }
      var secKids = typeof p.content === "function" ? await currentVm.evalBlockViews(p.content) : [];
      for (var sei = 0; sei < secKids.length; sei++) el.appendChild(await renderView(secKids[sei], pathKey + "/sec" + sei, navCtx));
    } else if (k === "List" || k === "Form") {
      el = doc.createElement("div");
      el.setAttribute("data-view", k);
      el.style.cssText = "display:flex;flex-direction:column;gap:6px;background:#f8fafc;border-radius:10px;padding:8px;";
      if (p.items && typeof p.rowContent === "function") {
        var arrItems = Array.from(p.items || []);
        for (var li = 0; li < arrItems.length; li++) {
          var rowRes = await currentVm.evalBlockViews(p.rowContent, arrItems[li]);
          var rowEl = doc.createElement("div");
          rowEl.style.cssText = "background:#fff;padding:8px 10px;border-radius:8px;border:1px solid #e2e8f0;";
          for (var rci = 0; rci < rowRes.length; rci++) rowEl.appendChild(await renderView(rowRes[rci], pathKey + "/r" + li + "/" + rci, navCtx));
          el.appendChild(rowEl);
        }
      } else if (typeof p.content === "function") {
        var lkids = await currentVm.evalBlockViews(p.content);
        for (var lki = 0; lki < lkids.length; lki++) el.appendChild(await renderView(lkids[lki], pathKey + "/l" + lki, navCtx));
      }
    } else if (k === "ForEach") {
      el = doc.createElement("div");
      el.setAttribute("data-view", "ForEach");
      el.style.cssText = "display:contents;";
      var fItems = p.data && p.data.__swiftRange
        ? (function () { var r = []; var end = p.data.inclusive ? p.data.end : p.data.end - 1; for (var x = p.data.start; x <= end; x++) r.push(x); return r; })()
        : Array.from(p.data || []);
      for (var fi = 0; fi < fItems.length; fi++) {
        var rowVs = await currentVm.evalBlockViews(p.content, fItems[fi]);
        for (var rvi = 0; rvi < rowVs.length; rvi++) el.appendChild(await renderView(rowVs[rvi], pathKey + "/fe" + fi + "/" + rvi, navCtx));
      }
    } else if (k === "Button") {
      el = doc.createElement("button");
      el.type = "button";
      el.setAttribute("data-view", "Button");
      el.style.cssText = "background:transparent;color:#007aff;border:0;font-weight:600;cursor:pointer;padding:6px 10px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;";
      if (p.labelFn) {
        var lvs = await currentVm.evalBlockViews(p.labelFn);
        for (var bi = 0; bi < lvs.length; bi++) el.appendChild(await renderView(lvs[bi], pathKey + "/lbl" + bi, navCtx));
      } else {
        el.textContent = String(p.title || "Button");
      }
      el.onclick = async function () {
        if (typeof p.action === "function") { await p.action({ __swiftArgs: true, pos: [], named: {} }); await scheduleRender(); }
      };
    } else if (k === "TextField" || k === "SecureField") {
      el = doc.createElement("input");
      el.type = k === "SecureField" ? "password" : "text";
      el.setAttribute("data-view", k);
      el.placeholder = String(p.prompt || "");
      el.value = p.binding && p.binding.__swiftBinding ? String(p.binding.get() || "") : "";
      el.style.cssText = "width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;";
      el.oninput = async function (ev) {
        if (p.binding && p.binding.__swiftBinding) { p.binding.set(ev.target.value); await scheduleRender(); }
      };
    } else if (k === "Toggle") {
      var wrapT = doc.createElement("label");
      wrapT.setAttribute("data-view", "Toggle");
      wrapT.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;";
      var spT = doc.createElement("span");
      spT.textContent = String(p.title || "");
      var chkT = doc.createElement("input");
      chkT.type = "checkbox";
      chkT.checked = p.binding && p.binding.__swiftBinding ? !!p.binding.get() : false;
      chkT.onchange = async function (ev) {
        if (p.binding && p.binding.__swiftBinding) { p.binding.set(!!ev.target.checked); await scheduleRender(); }
      };
      wrapT.appendChild(spT);
      wrapT.appendChild(chkT);
      el = wrapT;
    } else if (k === "Slider") {
      el = doc.createElement("input");
      el.type = "range";
      el.setAttribute("data-view", "Slider");
      el.min = String(p.min !== undefined ? p.min : 0);
      el.max = String(p.max !== undefined ? p.max : 100);
      el.value = p.binding && p.binding.__swiftBinding ? String(p.binding.get() || 0) : "0";
      el.oninput = async function (ev) {
        if (p.binding && p.binding.__swiftBinding) { p.binding.set(Number(ev.target.value)); await scheduleRender(); }
      };
    } else if (k === "Stepper") {
      el = doc.createElement("div");
      el.setAttribute("data-view", "Stepper");
      el.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;";
      var stLbl = doc.createElement("span"); stLbl.textContent = String(p.title || "");
      var btns = doc.createElement("div"); btns.style.cssText = "display:flex;gap:4px;";
      var minus = doc.createElement("button"); minus.type = "button"; minus.textContent = "−";
      var plus = doc.createElement("button"); plus.type = "button"; plus.textContent = "+";
      minus.style.cssText = plus.style.cssText = "padding:4px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f1f5f9;cursor:pointer;";
      minus.onclick = async function () { if (p.binding && p.binding.__swiftBinding) { p.binding.set(Number(p.binding.get() || 0) - 1); await scheduleRender(); } };
      plus.onclick = async function () { if (p.binding && p.binding.__swiftBinding) { p.binding.set(Number(p.binding.get() || 0) + 1); await scheduleRender(); } };
      btns.appendChild(minus); btns.appendChild(plus);
      el.appendChild(stLbl); el.appendChild(btns);
    } else if (k === "NavigationStack") {
      if (!navStack.length) {
        navStack.push({ title: "Home", contentFn: p.content, pathKey: pathKey + "/nav0" });
      }
      var curPage = navStack[navStack.length - 1];
      var pageCtx = { title: curPage.title };
      var navWrap = doc.createElement("div");
      navWrap.setAttribute("data-view", "NavigationStack");
      navWrap.style.cssText = "display:flex;flex-direction:column;height:100%;";
      var header = doc.createElement("header");
      header.style.cssText = "display:flex;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid #e2e8f0;margin-bottom:8px;font-weight:700;";
      if (navStack.length > 1) {
        var backB = doc.createElement("button");
        backB.type = "button";
        backB.textContent = "‹ Back";
        backB.style.cssText = "border:0;background:transparent;color:#007aff;font-weight:600;cursor:pointer;";
        backB.onclick = async function () { if (navStack.length > 1) { navStack.pop(); await scheduleRender(); } };
        header.appendChild(backB);
      }
      var titleEl = doc.createElement("span");
      header.appendChild(titleEl);
      var pageBody = doc.createElement("div");
      pageBody.style.cssText = "flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px;";
      var nkids = typeof curPage.contentFn === "function" ? await currentVm.evalBlockViews(curPage.contentFn) : [];
      for (var ni = 0; ni < nkids.length; ni++) {
        var childNode = nkids[ni];
        pageBody.appendChild(await renderView(childNode, curPage.pathKey + "/" + ni, pageCtx));
      }
      titleEl.textContent = pageCtx.title || curPage.title || "";
      navWrap.appendChild(header);
      navWrap.appendChild(pageBody);
      el = navWrap;
    } else if (k === "NavigationLink") {
      el = doc.createElement("button");
      el.type = "button";
      el.setAttribute("data-view", "NavigationLink");
      el.style.cssText = "display:flex;align-items:center;justify-content:space-between;width:100%;padding:8px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;cursor:pointer;text-align:left;";
      el.innerHTML = "<span>" + String(p.title || "Open") + "</span><span style='color:#94a3b8'>›</span>";
      el.onclick = async function () {
        if (typeof p.destFn === "function") {
          navStack.push({ title: String(p.title || ""), contentFn: p.destFn, pathKey: pathKey + "/dest" + navStack.length });
          await scheduleRender();
        }
      };
    } else {
      el = doc.createElement("div");
    }

    var foundNavTitle = applyModifiersToElement(el, v.modifiers || [], pathKey);
    if (foundNavTitle && navCtx) navCtx.title = foundNavTitle;
    return el;
  }

  var renderSeq = 0;
  async function renderNow() {
    if (!alive || !rootEntry || !root) return;
    var seq = ++renderSeq;
    activeSheet = null;
    var dom = await renderView(rootEntry, "root", null);
    if (seq !== renderSeq || !alive) return;
    root.innerHTML = "";
    root.appendChild(dom);
    if (activeSheet) {
      var shWrap = doc.createElement("div");
      shWrap.setAttribute("data-view", "Sheet");
      shWrap.style.cssText = "margin-top:10px;padding:12px;border:2px solid #007aff;border-radius:14px;background:#f0f9ff;";
      var sKids = await currentVm.evalBlockViews(activeSheet.fn);
      for (var i = 0; i < sKids.length; i++) shWrap.appendChild(await renderView(sKids[i], activeSheet.pathKey + "/" + i, null));
      root.appendChild(shWrap);
    }
  }

  var renderPromise = Promise.resolve();
  function scheduleRender() {
    renderPromise = renderPromise.then(renderNow);
    return renderPromise;
  }

  function makeViewBuiltins() {
    return {
      Text: function (ca) { return wrapViewNode("Text", { text: ca.pos[0] }); },
      Image: function (ca) { return wrapViewNode("Image", { name: ca.pos[0], systemName: ca.named.systemName }); },
      Label: function (ca) { return wrapViewNode("Label", { title: ca.pos[0], systemImage: ca.named.systemImage }); },
      Spacer: function () { return wrapViewNode("Spacer", {}); },
      Divider: function () { return wrapViewNode("Divider", {}); },
      VStack: function (ca) { return wrapViewNode("VStack", { alignment: ca.named.alignment, spacing: ca.named.spacing, content: ca.pos[ca.pos.length - 1] }); },
      HStack: function (ca) { return wrapViewNode("HStack", { alignment: ca.named.alignment, spacing: ca.named.spacing, content: ca.pos[ca.pos.length - 1] }); },
      ZStack: function (ca) { return wrapViewNode("ZStack", { content: ca.pos[ca.pos.length - 1] }); },
      Group: function (ca) { return wrapViewNode("Group", { content: ca.pos[ca.pos.length - 1] }); },
      ScrollView: function (ca) { return wrapViewNode("ScrollView", { content: ca.pos[ca.pos.length - 1] }); },
      Section: function (ca) { return wrapViewNode("Section", { header: ca.pos.length > 1 ? ca.pos[0] : ca.named.header, content: ca.pos[ca.pos.length - 1] }); },
      List: function (ca) {
        if (ca.pos.length >= 2 && Array.isArray(ca.pos[0])) return wrapViewNode("List", { items: ca.pos[0], rowContent: ca.pos[1] });
        return wrapViewNode("List", { content: ca.pos[ca.pos.length - 1] });
      },
      Form: function (ca) { return wrapViewNode("Form", { content: ca.pos[ca.pos.length - 1] }); },
      ForEach: function (ca) { return wrapViewNode("ForEach", { data: ca.pos[0], content: ca.pos[ca.pos.length - 1] }); },
      Button: function (ca) {
        if (typeof ca.pos[0] === "string") return wrapViewNode("Button", { title: ca.pos[0], action: ca.pos[1] });
        return wrapViewNode("Button", { action: ca.pos[0], labelFn: ca.named.label || ca.pos[1] });
      },
      TextField: function (ca) { return wrapViewNode("TextField", { prompt: ca.pos[0], binding: ca.named.text }); },
      SecureField: function (ca) { return wrapViewNode("SecureField", { prompt: ca.pos[0], binding: ca.named.text }); },
      Toggle: function (ca) { return wrapViewNode("Toggle", { title: ca.pos[0], binding: ca.named.isOn }); },
      Slider: function (ca) {
        var r = ca.named["in"];
        return wrapViewNode("Slider", { binding: ca.named.value, min: r ? r.start : 0, max: r ? r.end : 100 });
      },
      Stepper: function (ca) { return wrapViewNode("Stepper", { title: ca.pos[0], binding: ca.named.value }); },
      NavigationStack: function (ca) { return wrapViewNode("NavigationStack", { content: ca.pos[0] }); },
      NavigationView: function (ca) { return wrapViewNode("NavigationStack", { content: ca.pos[0] }); },
      NavigationLink: function (ca) { return wrapViewNode("NavigationLink", { title: ca.pos[0], destFn: ca.pos[1] }); },
      RoundedRectangle: function (ca) { return { __swiftShape: true, __radius: ca.named.cornerRadius || 10 }; },
      Circle: function () { return { __swiftShape: true, __radius: 999 }; },
      Color: {
        __swiftType: true, name: "Color", __hostType: true,
        construct: function (pos) { return { __swiftColor: true, hex: resolveColor(pos[0]) || "#007aff" }; },
        statics: Object.keys(COLOR_MAP).reduce(function (acc, k) { acc[k] = { __swiftColor: true, hex: COLOR_MAP[k] }; return acc; }, {})
      },
      Font: {
        __swiftType: true, name: "Font", __hostType: true,
        construct: function () { return { name: "body" }; },
        statics: {
          largeTitle: { name: "largeTitle" }, title: { name: "title" }, title2: { name: "title2" },
          headline: { name: "headline" }, subheadline: { name: "subheadline" }, caption: { name: "caption" },
          system: function (ca) { return { __systemSize: ca.named.size || 16, __systemWeight: ca.named.weight && ca.named.weight.__swiftImplicitMember && ca.named.weight.name === "bold" ? "700" : "400" }; }
        }
      },
      WindowGroup: function (ca) { return wrapViewNode("WindowGroup", { content: ca.pos[0] }); },
    };
  }

  async function bootApp() {
    stateStore = {};
    navStack = [];
    activeSheet = null;
    rootEntry = null;
    alive = true;

    currentVm = __cq_swift_engine(inputFiles, source, {
      onPrint: logLine,
      builtins: makeViewBuiltins(),
      onStateMutated: function () { scheduleRender(); }
    });
    await currentVm.run();
    var allTypes = currentVm.getTypes();
    if (allTypes.ContentView) {
      rootEntry = await currentVm.instantiate(allTypes.ContentView, [], {});
    } else {
      var viewType = Object.keys(allTypes).map(function (k) { return allTypes[k]; }).find(function (t) { return t.superName === "View"; });
      if (viewType) rootEntry = await currentVm.instantiate(viewType, [], {});
    }
    if (!rootEntry) throw new Error("Define a SwiftUI struct named ContentView conforming to View.");
    await scheduleRender();
  }

  function makeHelpers() {
    var normText = function () { return (root ? root.textContent || "" : "").replace(/\s+/g, " ").trim(); };
    async function click(selOrText) {
      var el = root ? root.querySelector(selOrText) : null;
      if (!el && root) {
        var all = root.querySelectorAll("button, label");
        for (var i = 0; i < all.length; i++) {
          if ((all[i].textContent || "").indexOf(selOrText) !== -1) { el = all[i]; break; }
        }
      }
      if (!el) throw new Error("Element not found for click: " + selOrText);
      if (el.tagName === "LABEL") {
        var inp = el.querySelector("input");
        if (inp) { inp.checked = !inp.checked; if (typeof inp.onchange === "function") await inp.onchange({ target: inp }); }
      } else if (typeof el.onclick === "function") await el.onclick();
      else el.click();
      await renderPromise;
    }
    async function type(selOrPlaceholder, val) {
      var el = root ? root.querySelector(selOrPlaceholder) : null;
      if (!el && root) {
        var inps = root.querySelectorAll("input");
        for (var i = 0; i < inps.length; i++) {
          if ((inps[i].placeholder || "").indexOf(selOrPlaceholder) !== -1 || selOrPlaceholder === "input") { el = inps[i]; break; }
        }
      }
      if (!el) throw new Error("Input not found: " + selOrPlaceholder);
      el.value = String(val);
      if (typeof el.oninput === "function") await el.oninput({ target: el });
      await renderPromise;
    }
    return {
      $logs: function () { return initialLogs.slice(); },
      $out: function () { return initialLogs.join("\n").trim(); },
      $text: normText,
      $html: function () { return root ? root.innerHTML : ""; },
      $el: function (s) { return root ? root.querySelector(s) : null; },
      $els: function (s) { return root ? Array.from(root.querySelectorAll(s)) : []; },
      $exists: function (s) { return !!(root && root.querySelector(s)); },
      $click: click,
      $type: type,
      $navDepth: function () { return navStack.length; },
    };
  }

  var initialError = null;
  return bootApp().catch(function (e) { initialError = errmsg(e); }).then(function () {
    var outText = initialLogs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var results = [];
    var chain = Promise.resolve();
    tests.forEach(function (t) {
      chain = chain.then(async function () {
        if (t.type === "code") { results.push({ name: t.name, passed: toRegex(t.value).test(source) }); return; }
        if (t.type === "nocode") { results.push({ name: t.name, passed: !toRegex(t.value).test(source) }); return; }
        if (initialError) { results.push({ name: t.name, passed: false, message: initialError }); return; }
        if (t.type === "output") {
          var exp = String(t.value).replace(/\\n/g, "\n").trim();
          results.push({ name: t.name, passed: outText === exp, message: outText === exp ? undefined : "Expected output:\n" + exp });
          return;
        }
        if (t.type === "includes") {
          var exp2 = String(t.value).replace(/\\n/g, "\n").trim();
          results.push({ name: t.name, passed: outText.indexOf(exp2) !== -1 });
          return;
        }
        if (t.type === "expr") {
          try {
            alive = false;
            await bootApp();
            var h = makeHelpers();
            var names = Object.keys(h);
            var vals = names.map(function (k) { return h[k]; });
            var fn = new Function(names.join(","), '"use strict"; return (async function(){ return (' + t.value + '); })();');
            var ok = await fn.apply(null, vals);
            results.push({ name: t.name, passed: !!ok });
          } catch (e) {
            results.push({ name: t.name, passed: false, message: errmsg(e) });
          }
          return;
        }
        results.push({ name: t.name, passed: false, message: "Unknown test type" });
      });
    });
    return chain.then(function () {
      function start(onLog) {
        if (initialError) return Promise.resolve();
        sink = { push: onLog };
        alive = false;
        return bootApp().catch(function (e) { onLog(errmsg(e)); });
      }
      function unmount() { alive = false; sink = null; if (root) root.innerHTML = ""; }
      return { logs: initialLogs, error: initialError, results: results, start: start, unmount: unmount };
    });
  });
}
`;
