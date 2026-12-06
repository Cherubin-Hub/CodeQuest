---
title: Final Project: CloudLaunch Page
kind: project
xp: 100
gems: 25
---
=== theory
For your **Tailwind CSS Beginner Capstone**, style the complete **CloudLaunch** product landing page using utilities, breakpoints, state variants, gradients, dark mode, and custom `@theme` tokens:
- Sticky translucent navbar with desktop links hidden on phones (`hidden md:flex`)
- Gradient hero banner with interactive CTA states (`hover:`, `focus:ring-2`, `transition`)
- Responsive 3-column bento grid (`grid-cols-1 md:grid-cols-3 gap-6`, `md:col-span-2`)
- Custom `@theme` `--color-brand` token highlighting the signup panel
- Dark-mode ready footer (`dark:bg-slate-950`, `dark:text-slate-100`)
=== task
Complete **CloudLaunch** across all sections:
1. In `<style>`, define `@theme { --color-brand: #0ea5e9; }` (without writing extra manual CSS classes).
2. `<header class="navbar">`: `sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800`.
3. `<nav class="nav-links">`: `hidden md:flex items-center gap-6`.
4. `<section class="hero">`: `max-w-5xl mx-auto mt-6 p-8 md:p-12 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white` with `<a class="hero-cta">`: `inline-block mt-6 px-6 py-3 rounded-lg bg-white text-slate-900 font-bold hover:bg-sky-50 focus:ring-2 transition`.
5. `<section class="bento">`: `max-w-5xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-6`, where `<article class="featured-tile">` spans 2 columns on desktop (`md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800`) and each `.tile` uses `p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800`.
6. `<section class="signup-card">`: `max-w-5xl mx-auto mt-8 p-6 rounded-2xl border-2 border-brand bg-sky-50 dark:bg-slate-900` with `<button class="brand-btn">`: `px-5 py-2.5 rounded-lg bg-brand text-white font-semibold hover:opacity-90 transition`.
7. `<footer class="site-footer">`: `mt-12 px-6 py-8 bg-slate-900 dark:bg-slate-950 text-slate-200 dark:text-slate-100 text-center`.
=== hint
Notice every section builds directly on what you learned — keep utilities directly on elements so only `@theme` lives in `<style>`.
=== starter
<style>
  /* Define @theme { --color-brand: #0ea5e9; } */
</style>

<div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
  <header class="navbar">
    <strong class="text-lg">CloudLaunch</strong>
    <nav class="nav-links">
      <a href="#features">Features</a>
      <a href="#signup">Early Access</a>
    </nav>
  </header>

  <main class="px-4">
    <section class="hero">
      <h1 class="text-3xl md:text-5xl font-extrabold">Deploy Frontend Apps in Seconds</h1>
      <p class="mt-3 text-lg text-sky-100">Zero-config global previews for every pull request.</p>
      <a class="hero-cta" href="#signup">Get Early Access</a>
    </section>

    <section id="features" class="bento">
      <article class="featured-tile">
        <h2 class="text-xl font-bold">Edge Preview URLs</h2>
        <p class="mt-2 text-slate-600 dark:text-slate-300">Share live staging snapshots with your team automatically.</p>
      </article>
      <article class="tile">
        <h2 class="text-xl font-bold">Zero Downtime</h2>
        <p class="mt-2 text-slate-600 dark:text-slate-300">Instant atomic rollbacks built in.</p>
      </article>
    </section>

    <section id="signup" class="signup-card">
      <h2 class="text-xl font-bold">Join the Beta</h2>
      <form class="mt-4 flex flex-col sm:flex-row gap-3">
        <input class="flex-1 rounded-lg border border-slate-300 px-3 py-2" type="email" placeholder="you@company.com" />
        <button class="brand-btn" type="submit">Request Invite</button>
      </form>
    </section>
  </main>

  <footer class="site-footer">Built with Tailwind CSS</footer>
</div>
=== solution
<style>
  @theme {
    --color-brand: #0ea5e9;
  }
</style>

<div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
  <header class="navbar sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
    <strong class="text-lg">CloudLaunch</strong>
    <nav class="nav-links hidden md:flex items-center gap-6">
      <a href="#features">Features</a>
      <a href="#signup">Early Access</a>
    </nav>
  </header>

  <main class="px-4">
    <section class="hero max-w-5xl mx-auto mt-6 p-8 md:p-12 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white">
      <h1 class="text-3xl md:text-5xl font-extrabold">Deploy Frontend Apps in Seconds</h1>
      <p class="mt-3 text-lg text-sky-100">Zero-config global previews for every pull request.</p>
      <a class="hero-cta inline-block mt-6 px-6 py-3 rounded-lg bg-white text-slate-900 font-bold hover:bg-sky-50 focus:ring-2 transition" href="#signup">Get Early Access</a>
    </section>

    <section id="features" class="bento max-w-5xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
      <article class="featured-tile md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h2 class="text-xl font-bold">Edge Preview URLs</h2>
        <p class="mt-2 text-slate-600 dark:text-slate-300">Share live staging snapshots with your team automatically.</p>
      </article>
      <article class="tile p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h2 class="text-xl font-bold">Zero Downtime</h2>
        <p class="mt-2 text-slate-600 dark:text-slate-300">Instant atomic rollbacks built in.</p>
      </article>
    </section>

    <section id="signup" class="signup-card max-w-5xl mx-auto mt-8 p-6 rounded-2xl border-2 border-brand bg-sky-50 dark:bg-slate-900">
      <h2 class="text-xl font-bold">Join the Beta</h2>
      <form class="mt-4 flex flex-col sm:flex-row gap-3">
        <input class="flex-1 rounded-lg border border-slate-300 px-3 py-2" type="email" placeholder="you@company.com" />
        <button class="brand-btn px-5 py-2.5 rounded-lg bg-brand text-white font-semibold hover:opacity-90 transition" type="submit">Request Invite</button>
      </form>
    </section>
  </main>

  <footer class="site-footer mt-12 px-6 py-8 bg-slate-900 dark:bg-slate-950 text-slate-200 dark:text-slate-100 text-center">Built with Tailwind CSS</footer>
</div>
=== tests
expr | Custom @theme defines --color-brand token | color(cssVar("--color-brand")) === "#0ea5e9"
expr | Navbar is sticky translucent and hides links until md | twProp(".navbar", "position") === "sticky" && alpha(twProp(".navbar", "background-color")) === 0.9 && twProp(".nav-links", "display") === "none" && twProp(".nav-links", "display", "md") === "flex"
expr | Hero features sky-to-indigo gradient and interactive CTA states | !!twProp(".hero", "background-image") && color(twProp(".hero", "--tw-gradient-from")) === "#0ea5e9" && color(twProp(".hero", "--tw-gradient-to")) === "#4f46e5" && color(twProp(".hero-cta", "background-color", "hover")) === "#f0f9ff" && hasClass(".hero-cta", "focus:ring-2")
expr | Bento grid adapts 1->3 columns with md:col-span-2 featured tile | twProp(".bento", "grid-template-columns") === "repeat(1, minmax(0, 1fr))" && twProp(".bento", "grid-template-columns", "md") === "repeat(3, minmax(0, 1fr))" && twProp(".featured-tile", "grid-column", "md") === "span 2 / span 2"
expr | Signup card & button apply @brand token and footer supports dark mode | color(twProp(".signup-card", "border-color")) === "#0ea5e9" && color(twProp(".brand-btn", "background-color")) === "#0ea5e9" && color(twProp(".site-footer", "background-color", "dark")) === "#020617" && twProp(".site-footer", "text-align") === "center"
