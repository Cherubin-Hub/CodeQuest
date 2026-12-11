import type { Metadata } from "next";
import { Newspaper } from "lucide-react";
import { ReleaseCard } from "@/components/news/ReleaseCard";
import { getProfile } from "@/lib/data";
import { NEWS_RELEASES } from "@/lib/news";

export const metadata: Metadata = { title: "News" };

export default async function NewsPage() {
  await getProfile();
  return (
    <div className="space-y-6 pb-8">
      <header className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-line bg-card text-gem"><Newspaper size={25} aria-hidden /></span>
        <div><p className="text-xs font-extrabold uppercase tracking-widest text-primary">CodeQuest news</p><h1 className="mt-1 text-3xl font-black">What&apos;s new</h1><p className="mt-2 text-sm text-muted">New lessons, better tools, and updates for your next adventure. Revisit them here anytime.</p></div>
      </header>
      {NEWS_RELEASES.map((release, index) => <ReleaseCard key={release.id} release={release} latest={index === 0} />)}
    </div>
  );
}
