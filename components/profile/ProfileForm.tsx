"use client";

import { useActionState, useState } from "react";
import { updateProfile, type FormState } from "@/app/actions";
import { AVATAR_COLORS } from "@/lib/game";

export function ProfileForm({ displayName, avatarSeed, dailyGoal }: { displayName: string; avatarSeed: string; dailyGoal: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, undefined);
  const [seed, setSeed] = useState(avatarSeed);

  return (
    <form action={action} className="mt-3 space-y-4">
      <label className="block">
        <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Display name</span>
        <input
          name="display_name"
          defaultValue={displayName}
          maxLength={40}
          required
          autoComplete="nickname"
          spellCheck={false}
          className="w-full rounded-xl border border-line bg-sunken px-4 py-2.5 outline-none focus:border-primary"
        />
      </label>

      <fieldset>
        <legend className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Avatar color</legend>
        <div className="flex gap-2">
          {Object.entries(AVATAR_COLORS).map(([key, color]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSeed(key)}
              aria-label={key}
              aria-pressed={seed === key}
              className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-card ${seed === key ? "ring-2 ring-ink" : ""}`}
              style={{ background: color }}
            />
          ))}
        </div>
        <input type="hidden" name="avatar_seed" value={seed} />
      </fieldset>

      <label className="block">
        <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Daily goal (lessons per day)</span>
        <select
          name="daily_goal"
          defaultValue={dailyGoal}
          className="w-full rounded-xl border border-line bg-sunken px-4 py-2.5 outline-none focus:border-primary"
        >
          {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "lesson" : "lessons"}
            </option>
          ))}
        </select>
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p role="status" className="text-sm text-green-300">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-3d rounded-xl bg-primary-strong px-6 py-2.5 font-extrabold text-white disabled:opacity-60">
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
