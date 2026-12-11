/**
 * The journey catalog shown on /journeys: learning paths (ordered courses toward a
 * goal) and single topics, grouped by area. Only items marked `available` have
 * lessons in the database today; everything else is a planned target.
 *
 * To launch a new topic: author its lessons in content/, then set `available: true`
 * (and `href` if it should open somewhere other than the Journey page).
 */

export type CatalogPath = {
  slug: string;
  /** Journey (paths.slug in the database) this card opens, when available. */
  journey?: string;
  title: string;
  icon: string; // emoji
  blurb: string;
  /** Topic slugs whose logos are shown on the card, in learning order. */
  stack?: string[];
  available?: boolean;
};

export type CatalogTopic = {
  slug: string;
  title: string;
  /** Short label drawn on the coloured tile. */
  badge: string;
  color: string; // tile background
  ink?: string; // tile text colour (defaults to white)
  note?: string; // e.g. "Part of JavaScript"
  /** Official logo in /public/logos (from Devicon, MIT, or Simple Icons, CC0). Topics without one show `badge`. */
  logo?: string;
  /** Dark single-colour logos are drawn in white on the brand-coloured tile so they stay visible. */
  mono?: boolean;
  /** Dark full-colour logos that are meant to sit on white get a light tile instead. */
  light?: boolean;
  available?: boolean;
  /** Journey (paths.slug in the database) this topic opens, when available. */
  journey?: string;
};

export type CatalogSection = { title: string; blurb: string; topics: CatalogTopic[] };

/** Emoji shown for each journey (paths.slug) in the switcher and cards. */
export const JOURNEY_ICONS: Record<string, string> = {
  "software-engineer": "💻",
  python: "🐍",
  sql: "🗃️",
  react: "⚛️",
  typescript: "🔷",
  "react-native": "📱",
  "html-css": "🌐",
  nodejs: "🟩",
  nextjs: "▲",
  angular: "🅰️",
  vue: "💚",
  tailwind: "🌊",
  php: "🐘",
  django: "🎸",
  aspnet: "🟣",
  terminal: "⌨️",
  powershell: "💠",
  git: "🔀",
  docker: "🐳",
  kubernetes: "☸️",
  dart: "🎯",
  flutter: "🦋",
  swift: "🦅",
  swiftui: "📲",
  kotlin: "💎",
  java: "☕",
  csharp: "🟪",
  go: "🐹",
  ruby: "♦️",
  lua: "🌙",
  postgresql: "🐘",
  r: "📈",
  excel: "📗",
  "power-bi": "📊",
  "machine-learning": "🤖",
  "ai-prompts": "💬",
  "ai-engineering": "🧠",
  pyspark: "⚡",
};

export const PATHS: CatalogPath[] = [
  {
    slug: "software-engineer",
    title: "Software Engineer",
    icon: "💻",
    blurb: "Start with JavaScript, then data structures, Git, SQL and writing code others can read.",
    stack: ["javascript", "git", "sql"],
    // Paths stay closed until every course in them is written; the topics stay open below.
    available: false,
    journey: "software-engineer",
  },
  { slug: "frontend-developer", title: "Frontend Developer", icon: "🖥️", blurb: "HTML, CSS, JavaScript and TypeScript, then React and Next.js projects.", stack: ["html", "css", "javascript", "typescript", "react", "nextjs"] },
  { slug: "backend-developer", title: "Backend Developer", icon: "🗄️", blurb: "Servers, APIs and databases with Python, SQL, Linux and Docker.", stack: ["python", "sql", "terminal", "docker"] },
  { slug: "full-stack-developer", title: "Full Stack Developer", icon: "🧱", blurb: "Build the page, the server and the database end to end.", stack: ["react", "nodejs", "postgresql"] },
  { slug: "devops", title: "DevOps", icon: "♾️", blurb: "Linux, Git, Docker, Kubernetes and automation, in the order teams use them.", stack: ["terminal", "git", "docker", "kubernetes"] },
  { slug: "data-analyst", title: "Data Analyst", icon: "📊", blurb: "Excel, SQL and Python to clean, query and chart real data.", stack: ["excel", "sql", "python"] },
  { slug: "data-scientist", title: "Data Scientist", icon: "🧪", blurb: "Python, statistics and machine learning from first model to evaluation.", stack: ["python", "pyspark", "machine-learning"] },
  { slug: "data-structures-algorithms", title: "Data Structures & Algorithms", icon: "🧩", blurb: "Core structures, sorting, recursion and graphs, then interview practice.", stack: ["python", "cpp", "java"] },
  { slug: "computer-networking", title: "Computer Networking", icon: "🌐", blurb: "How the internet works: OSI layers, IP addressing and subnetting." },
  { slug: "mern-stack-developer", title: "MERN Stack Developer", icon: "🍃", blurb: "MongoDB, Express, React and Node.js, up to a secured API.", stack: ["react", "nodejs", "javascript"] },
  { slug: "flutter-app-developer", title: "Flutter App Developer", icon: "📱", blurb: "Dart and Flutter, building complete cross-platform phone apps.", stack: ["dart", "flutter"] },
  { slug: "ios-app-developer", title: "iOS App Developer", icon: "🍏", blurb: "Swift and SwiftUI, from first screen to App Store-ready apps.", stack: ["swift", "swiftui"] },
  { slug: "unity-game-developer", title: "Unity Game Developer", icon: "🕹️", blurb: "C# and Unity scripting while building small 3D games.", stack: ["csharp", "unity"] },
  { slug: "godot-game-developer", title: "Godot Game Developer", icon: "🤖", blurb: "GDScript and Godot, shipping a series of 2D games.", stack: ["gdscript", "godot"] },
  { slug: "roblox-game-developer", title: "Roblox Game Developer", icon: "🎮", blurb: "Luau scripting and complete Roblox experiences.", stack: ["luau", "roblox"] },
  { slug: "python-game-developer", title: "Python Game Developer", icon: "👾", blurb: "Python and pygame, from an empty window to a platformer.", stack: ["python", "pygame"] },
];

export const SECTIONS: CatalogSection[] = [
  {
    title: "Web",
    blurb: "Build websites and web apps, from the first tag to full frameworks.",
    topics: [
      { slug: "html", title: "HTML", badge: "<>", color: "#e34f26", available: true, journey: "html-css", logo: "/logos/html.svg" },
      { slug: "css", title: "CSS", badge: "{}", color: "#2965f1", available: true, journey: "html-css", logo: "/logos/css.svg" },
      { slug: "javascript", title: "JavaScript", badge: "JS", color: "#f7df1e", ink: "#1d1e20", available: true, journey: "software-engineer", logo: "/logos/javascript.svg" },
      { slug: "typescript", title: "TypeScript", badge: "TS", color: "#3178c6", available: true, journey: "typescript", logo: "/logos/typescript.svg" },
      { slug: "react", title: "React", badge: "⚛", color: "#20232a", ink: "#61dafb", available: true, journey: "react", logo: "/logos/react.svg" },
      { slug: "nextjs", title: "Next.js", badge: "N", color: "#000000", available: true, journey: "nextjs", logo: "/logos/nextjs.svg", mono: true },
      { slug: "angular", title: "Angular", badge: "A", color: "#c3002f", available: true, journey: "angular", logo: "/logos/angular.svg" },
      { slug: "vue", title: "Vue", badge: "V", color: "#35495e", ink: "#41b883", available: true, journey: "vue", logo: "/logos/vue.svg" },
      { slug: "tailwind", title: "Tailwind CSS", badge: "~", color: "#0f172a", ink: "#38bdf8", available: true, journey: "tailwind", logo: "/logos/tailwind.svg" },
      { slug: "php", title: "PHP", badge: "php", color: "#777bb4", available: true, journey: "php", logo: "/logos/php.svg" },
      { slug: "django", title: "Django", badge: "dj", color: "#0c4b33", available: true, journey: "django", logo: "/logos/django.svg", mono: true },
      { slug: "nodejs", title: "Node.js", badge: "N", color: "#3c873a", available: true, journey: "nodejs", logo: "/logos/nodejs.svg" },
      { slug: "aspnet", title: "ASP.NET Core", badge: ".N", color: "#512bd4", available: true, journey: "aspnet", logo: "/logos/aspnet.svg", mono: true },
    ],
  },
  {
    title: "Programming languages",
    blurb: "General-purpose languages for apps, scripts and backends.",
    topics: [
      { slug: "python", title: "Python", badge: "Py", color: "#306998", ink: "#ffd43b", available: true, journey: "python", logo: "/logos/python.svg" },
      { slug: "java", title: "Java", badge: "J", color: "#e76f00", available: true, journey: "java", logo: "/logos/java.svg" },
      { slug: "csharp", title: "C#", badge: "C#", color: "#68217a", available: true, journey: "csharp", logo: "/logos/csharp.svg" },
      { slug: "go", title: "Go", badge: "Go", color: "#00add8", available: true, journey: "go", logo: "/logos/go.svg" },
      { slug: "ruby", title: "Ruby", badge: "Rb", color: "#cc342d", available: true, journey: "ruby", logo: "/logos/ruby.svg" },
      { slug: "kotlin", title: "Kotlin", badge: "K", color: "#7f52ff", available: true, journey: "kotlin", logo: "/logos/kotlin.svg" },
      { slug: "lua", title: "Lua", badge: "Lua", color: "#000080", available: true, journey: "lua", logo: "/logos/lua.svg", light: true },
    ],
  },
  {
    title: "Systems & hardware",
    blurb: "Get close to the machine: memory, chips and smart contracts.",
    topics: [
      { slug: "c", title: "C", badge: "C", color: "#5c6bc0", logo: "/logos/c.svg" },
      { slug: "cpp", title: "C++", badge: "C++", color: "#00599c", logo: "/logos/cpp.svg" },
      { slug: "rust", title: "Rust", badge: "Rs", color: "#b7410e", logo: "/logos/rust.svg", mono: true },
      { slug: "assembly", title: "Assembly", badge: "asm", color: "#455a64" },
      { slug: "verilog", title: "Verilog", badge: "V", color: "#00695c", logo: "/logos/verilog.svg" },
      { slug: "arduino", title: "Arduino", badge: "∞", color: "#00979d", logo: "/logos/arduino.svg" },
      { slug: "plc", title: "PLC Programming", badge: "PLC", color: "#ef6c00" },
      { slug: "cobol", title: "COBOL", badge: "CB", color: "#37474f", logo: "/logos/cobol.svg", mono: true },
      { slug: "solidity", title: "Solidity", badge: "◆", color: "#363636", logo: "/logos/solidity.svg", mono: true },
    ],
  },
  {
    title: "Mobile apps",
    blurb: "Build apps for iPhone and Android.",
    topics: [
      { slug: "react-native", title: "React Native", badge: "RN", color: "#20232a", ink: "#61dafb", available: true, journey: "react-native", logo: "/logos/react.svg" },
      { slug: "flutter", title: "Flutter", badge: "F", color: "#02569b", ink: "#54c5f8", available: true, journey: "flutter", logo: "/logos/flutter.svg" },
      { slug: "dart", title: "Dart", badge: "D", color: "#0175c2", available: true, journey: "dart", logo: "/logos/dart.svg" },
      { slug: "swift", title: "Swift", badge: "Sw", color: "#f05138", available: true, journey: "swift", logo: "/logos/swift.svg" },
      { slug: "swiftui", title: "SwiftUI", badge: "UI", color: "#1c7cf4", available: true, journey: "swiftui" },
    ],
  },
  {
    title: "Games",
    blurb: "Make your own games with popular engines.",
    topics: [
      { slug: "unity", title: "C# for Unity", badge: "U", color: "#7b5cf0", logo: "/logos/unity.svg", mono: true },
      { slug: "godot", title: "Godot", badge: "Gd", color: "#478cbf", logo: "/logos/godot.svg" },
      { slug: "pygame", title: "Pygame", badge: "Pg", color: "#2b5b84", ink: "#ffd43b" },
      { slug: "gdscript", title: "GDScript", badge: "GD", color: "#355570", logo: "/logos/godot.svg" },
      { slug: "roblox", title: "Roblox", badge: "R", color: "#e2231a", logo: "/logos/roblox.svg", mono: true },
      { slug: "luau", title: "Luau", badge: "Lu", color: "#00a2ff", note: "Roblox's version of Lua", logo: "/logos/luau.svg" },
    ],
  },
  {
    title: "Data & AI",
    blurb: "Query, analyze and chart data, and put AI to work.",
    topics: [
      { slug: "sql", title: "SQL", badge: "SQL", color: "#0f80cc", available: true, journey: "sql" },
      { slug: "postgresql", title: "PostgreSQL", badge: "PG", color: "#336791", logo: "/logos/postgresql.svg", available: true, journey: "postgresql" },
      { slug: "r", title: "R", badge: "R", color: "#276dc3", logo: "/logos/r.svg", available: true, journey: "r" },
      { slug: "excel", title: "Excel", badge: "X", color: "#217346", available: true, journey: "excel" },
      { slug: "power-bi", title: "Power BI", badge: "BI", color: "#f2c811", ink: "#1d1e20", available: true, journey: "power-bi" },
      { slug: "machine-learning", title: "Machine Learning", badge: "ML", color: "#00897b", available: true, journey: "machine-learning" },
      { slug: "ai-prompts", title: "AI Prompts", badge: "AI", color: "#8e44ad", available: true, journey: "ai-prompts" },
      { slug: "ai-engineering", title: "AI Engineering", badge: "</>", color: "#5b3fd1", available: true, journey: "ai-engineering" },
      { slug: "pyspark", title: "PySpark", badge: "Sp", color: "#e25a1c", logo: "/logos/pyspark.svg", available: true, journey: "pyspark" },
    ],
  },
  {
    title: "Tools & DevOps",
    blurb: "The command line and the tools every developer works with.",
    topics: [
      { slug: "terminal", title: "Terminal", badge: ">_", color: "#263238", ink: "#4ade80", available: true, journey: "terminal" },
      { slug: "powershell", title: "PowerShell", badge: "PS", color: "#2671be", available: true, journey: "powershell", logo: "/logos/powershell.svg" },
      { slug: "git", title: "Git", badge: "Git", color: "#f05033", available: true, journey: "git", logo: "/logos/git.svg" },
      { slug: "docker", title: "Docker", badge: "Dk", color: "#2496ed", available: true, journey: "docker", logo: "/logos/docker.svg" },
      { slug: "kubernetes", title: "Kubernetes", badge: "K8s", color: "#326ce5", available: true, journey: "kubernetes", logo: "/logos/kubernetes.svg" },
    ],
  },
];

/** Every topic, by slug. */
export const TOPICS: Record<string, CatalogTopic> = Object.fromEntries(SECTIONS.flatMap((s) => s.topics.map((t) => [t.slug, t])));

/** The topic whose logo stands for a journey (paths.slug), e.g. "html-css" → HTML. */
export function journeyTopic(journey: string): CatalogTopic | undefined {
  if (journey === "software-engineer") return TOPICS.javascript;
  return SECTIONS.flatMap((s) => s.topics).find((t) => t.journey === journey && t.logo);
}
