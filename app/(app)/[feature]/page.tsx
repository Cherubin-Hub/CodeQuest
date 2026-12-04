import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mascot } from "@/components/brand/Mascot";

const FEATURES: Record<string, { title: string; icon: string; blurb: string }> = {
  practice: { title: "Practice", icon: "🏋️", blurb: "Endless bite-sized challenges to sharpen what you've learned." },
  projects: { title: "Projects", icon: "🎨", blurb: "Guided multi-step projects you can add to your portfolio." },
  history: { title: "History", icon: "⏳", blurb: "Review every lesson you've completed and replay quizzes for bonus XP." },
  interview: { title: "Interview", icon: "💼", blurb: "Mock coding interviews with timed problems and feedback." },
  squads: { title: "Squads", icon: "👥", blurb: "Team up with friends, share streaks and compete as a squad." },
  store: { title: "Store", icon: "🏪", blurb: "Spend your gems on streak freezes, boosts and avatar flair." },
};

export async function generateMetadata({ params }: PageProps<"/[feature]">): Promise<Metadata> {
  const { feature } = await params;
  return { title: FEATURES[feature]?.title ?? "Not found" };
}

export default async function ComingSoonPage({ params }: PageProps<"/[feature]">) {
  const { feature } = await params;
  const f = FEATURES[feature];
  if (!f) notFound();

  return (
    <div className="rounded-xl border border-line bg-card p-8 text-center">
      <div className="text-5xl">{f.icon}</div>
      <h1 className="mt-3 text-2xl font-black">{f.title}</h1>
      <p className="mx-auto mt-2 max-w-sm text-muted">{f.blurb}</p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Mascot size={56} />
        <p className="rounded-xl bg-primary-soft px-4 py-2 text-sm font-bold text-primary">Coming soon — keep questing!</p>
      </div>
      <Link href="/" className="btn-3d mt-8 inline-block rounded-xl bg-primary-strong px-6 py-2.5 font-extrabold text-white">
        Back to Journey
      </Link>
    </div>
  );
}
