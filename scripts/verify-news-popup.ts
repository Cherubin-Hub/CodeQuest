import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { JSDOM } from "jsdom";
import { transform } from "sucrase";
import * as news from "../lib/news.ts";
import * as newsSession from "../lib/news-session.ts";

type Popup = React.ComponentType<{ userId: string; unread: boolean }>;

function fixture(claim: () => Promise<newsSession.NewsClaim>, pathname = "/") {
  const dom = new JSDOM('<button id="before">Previous focus</button><div id="root"></div>', { url: "http://localhost" });
  const globals = globalThis as unknown as Record<string, unknown>;
  const old = new Map<string, unknown>();
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, CustomEvent: dom.window.CustomEvent, IS_REACT_ACT_ENVIRONMENT: true })) {
    old.set(key, globals[key]);
    globals[key] = value;
  }
  // jsdom does not implement native modal focus/close behavior. Model only the
  // dialog API here; actual browser focus trapping remains the native contract.
  dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; this.querySelector("button")?.focus(); };
  dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new dom.window.Event("close")); };
  const require = createRequire(import.meta.url);
  const overrides: Record<string, unknown> = {
    "next/link": { default: ({ children, ...props }: React.ComponentProps<"a">) => React.createElement("a", props, children), __esModule: true },
    "next/navigation": { usePathname: () => pathname },
    "@/app/actions": { claimNewsPopup: claim },
    "@/lib/news": news,
    "@/lib/news-session": { ...newsSession, newsClientSession: newsSession.createNewsSession() },
  };
  const source = readFileSync(new URL("../components/news/NewsPopup.tsx", import.meta.url), "utf8");
  const compiled = transform(source, { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true }).code;
  const compiledModule = { exports: {} as { NewsPopup: Popup } };
  new Function("require", "module", "exports", compiled)((name: string) => overrides[name] ?? require(name), compiledModule, compiledModule.exports);
  const root = createRoot(dom.window.document.querySelector("#root")!);
  return {
    dom, root, Popup: compiledModule.exports.NewsPopup,
    async close() {
      await act(async () => root.unmount());
      dom.window.close();
      for (const [key, value] of old) {
        if (value === undefined) delete globals[key]; else globals[key] = value;
      }
    },
  };
}

test("popup opens once under Strict Mode, dismisses, and stays dismissed", async () => {
  let claims = 0;
  const view = fixture(async () => { claims++; return { show: true }; });
  try {
    await act(async () => view.root.render(React.createElement(React.StrictMode, null, React.createElement(view.Popup, { userId: "a", unread: true }))));
    const dialog = view.dom.window.document.querySelector("dialog");
    assert.ok(dialog?.open);
    assert.equal(claims, 1);
    assert.equal(dialog.getAttribute("aria-labelledby"), "news-popup-title");
    assert.equal(view.dom.window.document.body.style.overflow, "hidden");
    await act(async () => (dialog.querySelector('[aria-label="Close update"]') as HTMLButtonElement).click());
    assert.equal(view.dom.window.document.querySelector("dialog"), null);
    assert.equal(view.dom.window.document.body.style.overflow, "");
    await act(async () => view.root.render(null));
    await act(async () => view.root.render(React.createElement(view.Popup, { userId: "a", unread: true })));
    assert.equal(view.dom.window.document.querySelector("dialog"), null);
    assert.equal(claims, 1);
  } finally { await view.close(); }
});

test("already-seen accounts do not see a popup", async () => {
  const view = fixture(async () => ({ show: false }));
  try {
    await act(async () => view.root.render(React.createElement(view.Popup, { userId: "a", unread: true })));
    assert.equal(view.dom.window.document.querySelector("dialog"), null);
  } finally { await view.close(); }
});

test("the News page claims the update without interrupting the reader", async () => {
  let claims = 0;
  const view = fixture(async () => { claims++; return { show: true }; }, "/news");
  try {
    await act(async () => view.root.render(React.createElement(view.Popup, { userId: "a", unread: true })));
    assert.equal(claims, 1);
    assert.equal(view.dom.window.document.querySelector("dialog"), null);
  } finally { await view.close(); }
});

test("a failed receipt check does not interrupt learning or lock future retries", async () => {
  let claims = 0;
  const view = fixture(async () => ++claims === 1 ? { show: false, error: "offline" } : { show: true });
  try {
    await act(async () => view.root.render(React.createElement(view.Popup, { userId: "a", unread: true })));
    assert.equal(view.dom.window.document.querySelector("dialog"), null);
    await act(async () => view.root.render(null));
    await act(async () => view.root.render(React.createElement(view.Popup, { userId: "a", unread: true })));
    assert.ok(view.dom.window.document.querySelector("dialog")?.open);
    assert.equal(claims, 2);
  } finally { await view.close(); }
});
