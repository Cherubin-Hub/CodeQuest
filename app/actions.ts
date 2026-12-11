"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { CompleteLessonResult } from "@/lib/types";
import { findNewsRelease } from "@/lib/news";
import type { NewsClaim } from "@/lib/news-session";

/** Claim only when the signed-in client mounts, never during render/prefetch. */
export async function claimNewsPopup(releaseId: string): Promise<NewsClaim> {
  if (typeof releaseId !== "string" || !findNewsRelease(releaseId)) return { show: false };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { show: false, error: "Please sign in to check updates." };
  const { data, error } = await supabase.rpc("claim_news", { p_release_id: releaseId });
  if (error) return { show: false, error: "Could not check the latest update." };
  return { show: data === true };
}

export type FormState =
  | { error?: string; message?: string; values?: { email?: string; username?: string } }
  | undefined;

function friendlyAuthError(message: string) {
  if (/fetch failed/i.test(message)) return "Couldn't reach the login server. Check your connection and try again.";
  return message;
}

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const values = { email };
  if (!email || !password) return { error: "Enter your email and password.", values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: friendlyAuthError(error.message), values };

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const username = String(formData.get("username") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "UTC");
  const values = { email, username };

  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return { error: "Username must be 3–20 characters: letters, numbers or _.", values };
  }
  if (password.length < 8) return { error: "Password must be at least 8 characters.", values };

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || (await headers()).get("origin") || "";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username, display_name: username, timezone },
      emailRedirectTo: origin ? `${origin}/auth/confirm` : undefined,
    },
  });
  if (error) return { error: friendlyAuthError(error.message), values };

  // With email confirmation enabled there is no session yet.
  if (!data.session) {
    return { message: "Check your inbox to confirm your email, then log in." };
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function completeLesson(lessonId: string): Promise<{ result?: CompleteLessonResult; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("complete_lesson", { p_lesson_id: lessonId });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { result: data as CompleteLessonResult };
}

export async function claimMission(missionId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("claim_mission", { p_mission_id: missionId });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { result: data as { already_claimed: boolean; xp_earned?: number; gems_earned?: number; boost_earned?: boolean } };
}

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const display_name = String(formData.get("display_name") ?? "").trim().slice(0, 40);
  const avatar_seed = String(formData.get("avatar_seed") ?? "blue");
  const daily_goal = Number(formData.get("daily_goal") ?? 5);
  if (!display_name) return { error: "Display name can't be empty." };
  if (!Number.isInteger(daily_goal) || daily_goal < 1 || daily_goal > 20) return { error: "Daily goal must be 1–20." };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const id = claims?.claims?.sub;
  if (!id) redirect("/login");

  const { error } = await supabase.from("profiles").update({ display_name, avatar_seed, daily_goal }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { message: "Profile saved." };
}

/** Switch the learner's current journey (learning path), then open its Journey page. */
export async function setJourney(pathSlug: string) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: path } = await supabase.from("paths").select("slug").eq("slug", pathSlug).maybeSingle();
  if (!path) redirect("/journeys");

  const { error } = await supabase.from("profiles").update({ current_path: path.slug }).eq("id", userId);
  if (error) redirect("/journeys?error=switch");

  revalidatePath("/", "layout");
  redirect("/");
}
