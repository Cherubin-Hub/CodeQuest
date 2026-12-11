import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return <div role="status" className="space-y-6"><span className="sr-only">Loading news</span><Skeleton className="h-20 w-2/3" /><Skeleton className="h-96 w-full rounded-[22px]" /></div>;
}
