import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AuthScene, FloatingGlyphs } from "@/components/auth/AuthScene";
import { AuthModeToggle } from "@/components/auth/AuthModeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <FloatingGlyphs />
      <div className="absolute right-4 top-4 z-10">
        <AuthModeToggle />
      </div>
      <div className="auth-card relative grid min-h-[560px] w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-card shadow-[0_10px_0_rgb(0_0_0/0.2)] md:grid-cols-2">
        <AuthScene />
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
