import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Log in" };

const ERRORS: Record<string, string> = {
  confirm: "That confirmation link is invalid or has expired.",
  profile: "We couldn't load your profile. Has the database migration been applied?",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return <AuthForm mode="login" initialError={typeof error === "string" ? ERRORS[error] : undefined} />;
}
