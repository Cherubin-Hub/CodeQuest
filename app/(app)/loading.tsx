import { Skeleton } from "@/components/ui/Skeleton";
import { QuestLoader } from "@/components/theme/QuestLoader";

export default function Loading() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-line bg-card p-4" aria-hidden>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-6 w-64" />
        <Skeleton className="mt-4 h-2 w-full" />
      </div>
      <QuestLoader />
    </div>
  );
}
