"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { AtSign, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { signIn, signUp, type FormState } from "@/app/actions";
import { AuthBit } from "@/components/auth/AuthBit";
import { LoadingScreen } from "@/components/brand/LoadingScreen";

type Focus = "none" | "username" | "email" | "password";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/** 0–4: length, mixed case, digits, symbols. */
function strength(pw: string) {
  if (!pw) return 0;
  let s = pw.length >= 8 ? 1 : 0;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^a-zA-Z0-9]/.test(pw) || pw.length >= 14) s++;
  return s;
}
const STRENGTH = [
  { label: "Too short", color: "var(--color-danger)" },
  { label: "Weak", color: "var(--color-danger)" },
  { label: "Okay", color: "var(--color-streak)" },
  { label: "Good", color: "var(--color-gem)" },
  { label: "Strong", color: "var(--color-success)" },
];

export function AuthForm({ mode, initialError }: { mode: "login" | "signup"; initialError?: string }) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(mode === "login" ? signIn : signUp, undefined);
  const action = (formData: FormData) => {
    // Daily streaks roll over at the learner's local midnight.
    formData.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    dispatch(formData);
  };

  const [focus, setFocus] = useState<Focus>("none");
  const [typed, setTyped] = useState(0);
  const [showPw, setShowPw] = useState(false);
  const [pw, setPw] = useState("");
  const pwId = useId();

  const error = state?.error ?? initialError;
  const isSignup = mode === "signup";
  // Bit's eyes follow the caret across the field as you type.
  const look = focus === "email" || focus === "username" ? Math.min(1, typed / 22) * 2 - 1 : null;
  const score = strength(pw);

  const track = (f: Focus) => ({
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      setFocus(f);
      setTyped(e.currentTarget.value.length);
    },
    onBlur: () => setFocus("none"),
    onInput: (e: React.FormEvent<HTMLInputElement>) => setTyped(e.currentTarget.value.length),
  });

  return (
    <div>
      {pending && (
        // Shown while the sign-in request runs; a short fade-in delay avoids a flash on quick errors.
        <LoadingScreen label={isSignup ? "Creating your account…" : "Logging you in…"} />
      )}

      <div className="auth-in flex items-end gap-3" style={delay(60)}>
        <AuthBit look={look} cover={focus === "password"} peek={showPw} size={84} />
        <div className="pb-2">
          <h1 className="text-2xl font-black leading-tight">{isSignup ? "Create your account" : "Welcome back!"}</h1>
          <p className="mt-0.5 text-sm text-muted">
            {isSignup ? "Start your coding quest. It's free." : "Log in to continue your streak."}
          </p>
        </div>
      </div>

      {/* Login / signup switch with a sliding pill */}
      <nav aria-label="Log in or sign up" className="auth-in relative mt-5 grid grid-cols-2 rounded-full border-2 border-line bg-sunken p-1" style={delay(120)}>
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full border-2 border-line bg-card transition-transform duration-300"
          style={{ transform: isSignup ? "translateX(100%)" : "none" }}
        />
        <Link href="/login" aria-current={!isSignup ? "page" : undefined} className={`relative py-2 text-center text-sm font-black ${!isSignup ? "text-gem" : "text-muted hover:text-ink"}`}>
          Log in
        </Link>
        <Link href="/signup" aria-current={isSignup ? "page" : undefined} className={`relative py-2 text-center text-sm font-black ${isSignup ? "text-gem" : "text-muted hover:text-ink"}`}>
          Sign up
        </Link>
      </nav>

      {/* Re-keyed on each new error so the shake replays. */}
      <form key={error ?? "ok"} action={action} className={`mt-5 space-y-4 ${error ? "auth-shake" : ""}`}>
        {isSignup && (
          <Field
            label="Username"
            name="username"
            placeholder="pixel_dev"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            pattern="[a-zA-Z0-9_]{3,20}"
            title="3 to 20 letters, numbers or underscores"
            defaultValue={state?.values?.username}
            icon={<AtSign size={18} />}
            style={delay(180)}
            {...track("username")}
          />
        )}
        {/* defaultValue keeps what was typed after React resets the form on a failed submit */}
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state?.values?.email}
          icon={<Mail size={18} />}
          style={delay(isSignup ? 240 : 180)}
          {...track("email")}
        />
        <div className="auth-in" style={delay(isSignup ? 300 : 240)}>
          <Field
            label="Password"
            name="password"
            type={showPw ? "text" : "password"}
            placeholder={isSignup ? "At least 8 characters…" : "••••••••"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            id={pwId}
            minLength={isSignup ? 8 : undefined}
            icon={<Lock size={18} />}
            noAnimate
            onChange={(e) => setPw(e.currentTarget.value)}
            {...track("password")}
            trailing={
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
                aria-pressed={showPw}
                aria-controls={pwId}
                className="rounded-lg p-1.5 text-muted hover:bg-card-2 hover:text-ink"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          {isSignup && pw && (
            <div className="mt-2" aria-live="polite">
              <div className="grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 rounded-full transition-colors duration-300"
                    style={{ background: score >= i ? STRENGTH[score].color : "var(--color-line)" }}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs font-bold" style={{ color: STRENGTH[score].color }}>
                Password strength: {STRENGTH[score].label}
              </p>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="animate-pop rounded-xl border-2 border-danger/50 bg-danger/10 p-3 text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        {state?.message && (
          <p role="status" className="animate-pop rounded-xl border-2 border-success/50 bg-success/10 p-3 text-sm font-semibold text-success">
            <span aria-hidden>✉️</span> {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="auth-in auth-cta btn3d relative w-full overflow-hidden py-3 disabled:opacity-80"
          style={delay(isSignup ? 360 : 300)}
        >
          <span className="relative flex items-center justify-center gap-2">
            {pending && <Loader2 size={18} className="motion-safe:animate-spin" />}
            {pending ? (isSignup ? "CREATING YOUR ACCOUNT…" : "LOGGING IN…") : isSignup ? "START LEARNING" : "LOG IN"}
            {!pending && <span aria-hidden>▸</span>}
          </span>
        </button>
      </form>

      <p className="auth-in mt-6 text-center text-sm text-muted" style={delay(isSignup ? 420 : 360)}>
        {isSignup ? "Already have an account? " : "New to CodeQuest? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-black text-gem hover:underline">
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  icon,
  trailing,
  noAnimate,
  style,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  icon: React.ReactNode;
  trailing?: React.ReactNode;
  noAnimate?: boolean;
}) {
  return (
    <label className={`block ${noAnimate ? "" : "auth-in"}`} style={style}>
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">{label}</span>
      <span className="auth-field group flex items-center gap-2 rounded-xl border-2 border-line bg-sunken px-3 transition-[border-color,box-shadow] duration-200 focus-within:border-gem">
        <span className="text-faint transition-colors group-focus-within:text-gem" aria-hidden>
          {icon}
        </span>
        <input required {...rest} className="min-w-0 flex-1 bg-transparent py-3 text-ink outline-none placeholder:text-faint" />
        {trailing}
      </span>
    </label>
  );
}
