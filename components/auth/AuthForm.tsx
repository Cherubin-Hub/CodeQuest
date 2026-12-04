"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type FormState } from "@/app/actions";

export function AuthForm({ mode, initialError }: { mode: "login" | "signup"; initialError?: string }) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(mode === "login" ? signIn : signUp, undefined);
  const action = (formData: FormData) => {
    // Daily streaks roll over at the learner's local midnight.
    formData.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    dispatch(formData);
  };

  const error = state?.error ?? initialError;
  const isSignup = mode === "signup";

  return (
    <div>
      <h2 className="text-2xl font-black">{isSignup ? "Create your account" : "Welcome back!"}</h2>
      <p className="mt-1 text-sm text-muted">
        {isSignup ? "Start your coding quest — it's free." : "Log in to continue your streak."}
      </p>

      <form action={action} className="mt-6 space-y-4">
        {isSignup && (
          <Field
            label="Username"
            name="username"
            placeholder="pixel_dev"
            autoComplete="username"
            pattern="[a-zA-Z0-9_]{3,20}"
            defaultValue={state?.values?.username}
          />
        )}
        {/* defaultValue keeps what was typed after React resets the form on a failed submit */}
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          defaultValue={state?.values?.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          placeholder={isSignup ? "At least 8 characters" : "••••••••"}
          autoComplete={isSignup ? "new-password" : "current-password"}
          minLength={isSignup ? 8 : undefined}
        />

        {error && <p className="rounded-lg border border-danger/50 bg-danger/10 p-3 text-sm text-red-300">{error}</p>}
        {state?.message && (
          <p className="rounded-lg border border-success/50 bg-success/10 p-3 text-sm text-green-300">{state.message}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn-3d w-full rounded-xl bg-primary-strong py-3 font-extrabold text-white disabled:opacity-60"
        >
          {pending ? "Please wait…" : isSignup ? "Start learning" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? "Already have an account? " : "New to CodeQuest? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-bold text-primary hover:underline">
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  const { label, ...rest } = props;
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">{label}</span>
      <input
        required
        {...rest}
        className="w-full rounded-xl border border-line bg-sunken px-4 py-3 text-ink outline-none placeholder:text-faint focus:border-primary"
      />
    </label>
  );
}
