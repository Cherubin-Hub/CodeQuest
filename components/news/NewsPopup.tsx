"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Newspaper, Sparkles, X } from "lucide-react";
import { claimNewsPopup } from "@/app/actions";
import { LATEST_NEWS, newsDate } from "@/lib/news";
import { newsClientSession as session, NEWS_SEEN_EVENT } from "@/lib/news-session";

export function NewsPopup({ userId, unread }: { userId: string; unread: boolean }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const isNewsPage = usePathname() === "/news";

  useEffect(() => {
    if (!unread) return;
    let active = true;
    void session.claim(userId, LATEST_NEWS.id, () => claimNewsPopup(LATEST_NEWS.id)).then(result => {
      if (!active || result.error) return;
      session.acknowledge(userId, LATEST_NEWS.id);
      window.dispatchEvent(new CustomEvent(NEWS_SEEN_EVENT));
      if (result.show && session.consume(userId, LATEST_NEWS.id) && !isNewsPage) setOpen(true);
    });
    return () => { active = false; };
  }, [userId, unread, isNewsPage]);

  useEffect(() => {
    if (!open || !dialog.current) return;
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open]);

  const dismiss = () => {
    dialog.current?.close();
    setOpen(false);
  };

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="news-popup-title"
      aria-describedby="news-popup-summary"
      aria-modal="true"
      onClose={() => setOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-[24px] border-2 border-line bg-card p-0 text-ink shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <section>
        <header className="relative overflow-hidden border-b border-line bg-primary-soft px-6 pb-6 pt-7">
          <Sparkles size={100} aria-hidden className="pointer-events-none absolute -right-4 top-10 rotate-12 text-primary/10" />
          <button type="button" onClick={dismiss} autoFocus aria-label="Close update" className="absolute right-3 top-3 rounded-lg p-2 text-muted hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"><X size={20} aria-hidden /></button>
          <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border-2 border-primary/25 bg-card text-primary"><Newspaper size={25} aria-hidden /></span>
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">What&apos;s new · {newsDate(LATEST_NEWS.date)}</p>
          <h2 id="news-popup-title" className="relative mt-2 pr-3 text-2xl font-black leading-tight">{LATEST_NEWS.title}</h2>
          <p id="news-popup-summary" className="relative mt-3 text-sm leading-relaxed text-muted">{LATEST_NEWS.summary}</p>
        </header>
        <div className="px-6 pb-6 pt-5">
          <ul className="space-y-4">
            {LATEST_NEWS.highlights.slice(0, 3).map(item => <li key={item.title} className="flex items-start gap-2.5"><Check size={18} aria-hidden className="mt-0.5 shrink-0 text-success" /><div><p className="text-sm font-extrabold">{item.title}</p><p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p></div></li>)}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/journeys" onClick={dismiss} className="btn-3d flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-strong px-5 py-3 text-sm font-extrabold text-white">Let&apos;s explore <ArrowRight size={16} aria-hidden /></Link>
            <Link href="/news" onClick={dismiss} className="flex flex-1 items-center justify-center rounded-xl border-2 border-line px-5 py-3 text-sm font-extrabold text-ink hover:bg-card-2">Read all updates</Link>
          </div>
          <p className="mt-4 text-center text-xs text-muted">You&apos;ll see this update once. Find it anytime in News.</p>
        </div>
      </section>
    </dialog>
  );
}
