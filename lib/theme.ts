// Appearance settings shared by the server (root layout reads the cookies) and the client (theme picker).

export const MODE_COOKIE = "cq-mode";
export const QUEST_COOKIE = "cq-quest";

export const MODES = ["system", "dark", "light"] as const;
export type Mode = (typeof MODES)[number];

export type QuestKey =
  | "classic"
  | "island"
  | "stars"
  | "tower"
  | "pixel"
  | "metro"
  | "tree"
  | "board"
  | "garden"
  | "circuit"
  | "race"
  | "dive"
  | "comic";

export type QuestTheme = {
  key: QuestKey;
  name: string;
  icon: string;
  blurb: string;
  /** Loading-screen caption. */
  loading: string;
};

export const QUEST_THEMES: QuestTheme[] = [
  { key: "island", name: "Island hop", icon: "🏝️", blurb: "Hop between isometric islands linked by glowing bridges.", loading: "Raising islands…" },
  { key: "stars", name: "Star chart", icon: "🌌", blurb: "Light up stars and draw a constellation for every chapter.", loading: "Aligning the stars…" },
  { key: "tower", name: "Tower climb", icon: "🏰", blurb: "Clear the floors of a dungeon tower, with a boss on top.", loading: "Lighting the torches…" },
  { key: "pixel", name: "Pixel quest", icon: "👾", blurb: "A retro 8-bit world of platforms, coins and a pixel hero.", loading: "PRESS START" },
  { key: "metro", name: "Metro map", icon: "🚇", blurb: "Ride a transit line where every lesson is a station.", loading: "Next train arriving…" },
  { key: "tree", name: "Skill tree", icon: "🌳", blurb: "Unlock an RPG talent tree as energy flows up its branches.", loading: "Growing your talents…" },
  { key: "board", name: "Board game", icon: "🎲", blurb: "Move your token across a board of lesson and bonus tiles.", loading: "Rolling the dice…" },
  { key: "garden", name: "Code garden", icon: "🌱", blurb: "Grow a tree that bears one fruit for every lesson.", loading: "Watering the garden…" },
  { key: "circuit", name: "Circuit board", icon: "🔌", blurb: "Power up chips as current flows along the traces.", loading: "Powering up…" },
  { key: "race", name: "Grand prix", icon: "🏎️", blurb: "Race around a circuit and pass every checkpoint.", loading: "Lights out and away…" },
  { key: "dive", name: "Deep dive", icon: "🤿", blurb: "Dive deeper with every lesson and find the treasure below.", loading: "Diving in…" },
  { key: "comic", name: "Comic book", icon: "💥", blurb: "Your chapters unfold as panels of a comic book.", loading: "Turning the page…" },
  { key: "classic", name: "Classic list", icon: "📋", blurb: "The original compact list of chapters and lessons.", loading: "Loading your journey…" },
];

export const DEFAULT_MODE: Mode = "system";
export const DEFAULT_QUEST: QuestKey = "island";

export function parseMode(v: string | undefined): Mode {
  return (MODES as readonly string[]).includes(v ?? "") ? (v as Mode) : DEFAULT_MODE;
}

export function parseQuest(v: string | undefined): QuestKey {
  return QUEST_THEMES.some((t) => t.key === v) ? (v as QuestKey) : DEFAULT_QUEST;
}

export function questTheme(key: QuestKey): QuestTheme {
  return QUEST_THEMES.find((t) => t.key === key) ?? QUEST_THEMES[0];
}
