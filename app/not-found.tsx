import Link from "next/link";
import { Mascot } from "@/components/brand/Mascot";

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Mascot size={96} />
      <h1 className="text-3xl font-black">404 — quest not found</h1>
      <p className="text-muted">This page wandered off the map.</p>
      <Link href="/" className="btn-3d rounded-xl bg-primary-strong px-6 py-2.5 font-extrabold text-white">
        Back to Journey
      </Link>
    </main>
  );
}
