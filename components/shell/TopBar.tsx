import Link from "next/link";
import { getProfile } from "@/lib/data";
import { StatsBar } from "@/components/rail/RightRail";
import { Avatar } from "@/components/ui/Avatar";
import { ModeKnob } from "./ModeKnob";

/** Journey switcher, streak / gems / energy chips, the dark-light switch and the learner's avatar. */
export async function TopBar() {
  const profile = await getProfile();
  const name = profile.display_name || profile.username;
  return (
    <>
      <StatsBar profile={profile} />
      <span className="hidden sm:block">
        <ModeKnob />
      </span>
      <Link href="/profile" aria-label="Profile" className="hidden rounded-full sm:block">
        <Avatar name={name} seed={profile.avatar_seed} size={36} />
      </Link>
    </>
  );
}

/** Placeholder while the top bar's data loads. */
export function TopBarSkeleton() {
  return (
    <div className="flex flex-1 items-center gap-2" aria-hidden>
      <span className="sk h-[38px] w-28 rounded-full" />
      <span className="flex-1" />
      <span className="sk h-[38px] w-16 rounded-full" />
      <span className="sk h-[38px] w-16 rounded-full" />
      <span className="sk h-[38px] w-16 rounded-full" />
      <span className="sk hidden h-[34px] w-[62px] rounded-full sm:block" />
      <span className="sk hidden h-9 w-9 rounded-full sm:block" />
    </div>
  );
}
