import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Nunito, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { MODE_COOKIE, QUEST_COOKIE, parseMode, parseQuest } from "@/lib/theme";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800", "900"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "CodeQuest — learn to code like it's a game", template: "%s · CodeQuest" },
  description: "Bite-sized coding lessons with XP, streaks, leagues and daily missions.",
};

// Browser UI colour (mobile address bar) matches the page background: dark #12141a, light #fff8ee.
const THEME_COLOR = { dark: "#12141a", light: "#fff8ee" };

export async function generateViewport(): Promise<Viewport> {
  const mode = parseMode((await cookies()).get(MODE_COOKIE)?.value);
  if (mode !== "system") return { themeColor: THEME_COLOR[mode] };
  return {
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
      { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
    ],
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Appearance lives in cookies so the server renders the right theme on the first paint (no flash).
  const store = await cookies();
  const mode = parseMode(store.get(MODE_COOKIE)?.value);
  const quest = parseQuest(store.get(QUEST_COOKIE)?.value);

  return (
    <html
      lang="en"
      data-mode={mode}
      data-quest={quest}
      className={`${nunito.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg text-ink">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider initialMode={mode} initialQuest={quest}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
