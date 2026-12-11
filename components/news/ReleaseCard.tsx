import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { newsDate, type NewsRelease } from "@/lib/news";

export function ReleaseCard({ release, latest = false }: { release: NewsRelease; latest?: boolean }) {
  return (
    <article id={release.id} className="scroll-mt-6 overflow-hidden rounded-[22px] border-2 border-line bg-card">
      <div className="border-b border-line bg-primary-soft p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          {latest && <span className="rounded-full bg-primary px-2.5 py-1 text-bg">LATEST UPDATE</span>}
          <span className="text-primary">{release.category}</span>
          <span className="text-muted" aria-hidden>·</span>
          <time dateTime={release.date} className="text-muted">{newsDate(release.date)}</time>
        </div>
        <h2 className="mt-4 max-w-xl text-2xl font-black leading-tight sm:text-3xl">{release.title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{release.summary}</p>
      </div>
      <div className="space-y-6 p-5 sm:p-7">
        {release.levels && (
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Lessons and final projects by skill level for {release.title}</caption>
              <thead className="bg-card-2 text-xs uppercase tracking-wide text-muted">
                <tr><th scope="col" className="px-4 py-3">Level</th><th scope="col" className="px-4 py-3">Lessons</th><th scope="col" className="px-4 py-3">Final project</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {release.levels.map(level => <tr key={level.name}><th scope="row" className="px-4 py-3 font-extrabold">{level.name}</th><td className="px-4 py-3 font-black text-primary">{level.lessons}</td><td className="px-4 py-3 text-muted">{level.project}</td></tr>)}
              </tbody>
            </table>
          </div>
        )}
        <ul className="space-y-5">
          {release.highlights.map(item => (
            <li key={item.title} className="flex gap-3">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-success-soft text-success"><Check size={16} aria-hidden /></span>
              <div><h3 className="font-extrabold">{item.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p></div>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <p className="flex items-center gap-2 text-xs font-bold text-muted"><Sparkles size={15} aria-hidden className="text-gem" /> Your completed lessons stay with you.</p>
          <Link href="/journeys" className="btn-3d inline-flex items-center gap-2 rounded-xl bg-primary-strong px-5 py-2.5 text-sm font-extrabold text-white">Explore journeys <ArrowUpRight size={16} aria-hidden /></Link>
        </div>
      </div>
    </article>
  );
}
