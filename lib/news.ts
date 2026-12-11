export type NewsRelease = {
  id: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  highlights: { title: string; description: string }[];
  levels?: { name: string; lessons: number; project: string }[];
};

/** Newest first. Add a new ID for each announcement; never reuse an old ID. */
export const NEWS_RELEASES: readonly NewsRelease[] = [
  {
    id: "2026-12-11-javascript-journey",
    date: "2026-12-11",
    category: "Learning update",
    title: "Your JavaScript journey just got bigger",
    summary: "Go from your first line of code to building independent applications with 210 JavaScript lessons across four skill levels.",
    highlights: [
      { title: "A clearer path from Beginner to Expert", description: "Practice in smaller steps, strengthen your debugging skills, and finish each level with a practical project." },
      { title: "Browser labs you can actually use", description: "Build interfaces with real DOM events, forms, accessible controls, modules, and isolated storage and HTTP exercises." },
      { title: "More than getting the right answer", description: "Learn testing, asynchronous code, security boundaries, performance, and how to document and deliver your own application." },
      { title: "Know when your next quest is opening", description: "Journey cards and lesson links now show loading feedback, so you can see that your click is working." },
    ],
    levels: [
      { name: "Beginner", lessons: 92, project: "Expense Tracker" },
      { name: "Intermediate", lessons: 45, project: "Accessible Task Board" },
      { name: "Advanced", lessons: 44, project: "Bounded Task Pool" },
      { name: "Expert", lessons: 29, project: "Workflow Engine and independent delivery" },
    ],
  },
];

export const LATEST_NEWS = NEWS_RELEASES[0];

export function findNewsRelease(id: string) {
  return NEWS_RELEASES.find(release => release.id === id);
}

export function newsDate(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
