import { LogoMark } from "@/components/brand/Logo";
import { Mascot } from "@/components/brand/Mascot";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-card md:grid-cols-2">
        <section className="relative hidden flex-col justify-between bg-gradient-to-br from-[#14354a] to-[#1a1b1d] p-8 md:flex">
          <div className="flex items-center gap-2">
            <LogoMark size={34} />
            <span className="text-2xl font-black text-primary">
              Code<span className="text-ink">Quest</span>
            </span>
          </div>
          <div>
            <Mascot size={120} />
            <h1 className="mt-6 text-3xl font-black leading-tight">
              Level up your coding skills, <span className="text-primary">one quest at a time.</span>
            </h1>
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li>🔥 Keep your daily streak alive</li>
              <li>💎 Earn XP and gems for every lesson</li>
              <li>🏆 Climb the weekly league</li>
            </ul>
          </div>
          <p className="text-xs text-faint">Bite-sized lessons. Real code. Instant feedback.</p>
        </section>
        <section className="p-6 sm:p-10">
          {!isSupabaseConfigured && (
            <div className="mb-6 rounded-lg border border-amber bg-amber/10 p-3 text-sm text-gem">
              Supabase isn&apos;t configured yet. Copy <code>.env.example</code> to <code>.env.local</code> and add your
              project URL and key.
            </div>
          )}
          {children}
        </section>
      </div>
    </main>
  );
}
