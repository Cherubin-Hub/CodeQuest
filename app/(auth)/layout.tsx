import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AuthScene } from "@/components/auth/AuthScene";
import { ModeKnob } from "@/components/shell/ModeKnob";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main-content" className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4 z-10">
        <ModeKnob />
      </div>
      <div className="auth-card relative grid min-h-[580px] w-full max-w-4xl overflow-hidden rounded-[26px] border-2 border-line bg-card shadow-[var(--shadow-soft)] md:grid-cols-2">
        <AuthScene />
        <section className="p-6 sm:p-10">
          {!isSupabaseConfigured && (
            <div className="mb-6 rounded-xl border-2 border-gem/60 bg-gem/10 p-3 text-sm text-gem">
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
