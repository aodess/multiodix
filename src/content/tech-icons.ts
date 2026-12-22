/**
 * Technologies on the home page orbit: names, brand colours and descriptions (English on every language, owner 22.12.2026).
 * Logos: public/img/tech.svg, one cached file, one <symbol id> per technology — Simple Icons (https://simpleicons.org, CC0 1.0),
 * the names and marks belong to their owners; SQL, Telegram Stars, Mastercard, account and bookkeeping are drawn by us.
 * To add one: a <symbol> in tech.svg, a line here, and a new number in TECH_SPRITE. Item i goes to ring i % 3,
 * so the total must be divisible by 3; the first lines are seen first.
 */
export interface TechItem {
  name: string;
  /** Symbol id in public/img/tech.svg. */
  id: string;
  /** The whole plate is painted in the brand's colours. */
  bg: string;
  /** Logo and name colour on that background. */
  ink: string;
  about: string;
}

export const TECH_SPRITE = "/img/tech.svg?v=1";
export const TECH_RINGS = 3;

export const TECH: TechItem[] = [
  { name: "OpenAI", id: "openai", bg: "linear-gradient(145deg,#12a883,#0b6b55)", ink: "#fff", about: "GPT models for text, images and voice" },
  { name: "Claude Code", id: "claudecode", bg: "linear-gradient(145deg,#2a2522,#171310)", ink: "#e58a69", about: "AI agent that writes, tests and ships code" },
  { name: "TypeScript", id: "typescript", bg: "linear-gradient(145deg,#4a92dc,#2862a3)", ink: "#fff", about: "Typed code for maintainable apps and websites" },
  { name: "Swift", id: "swift", bg: "linear-gradient(145deg,#ff9a3d,#f0412c)", ink: "#fff", about: "Native iPhone apps and Apple device features" },
  { name: "Claude", id: "claude", bg: "linear-gradient(145deg,#e08a6b,#c15f3f)", ink: "#fff", about: "AI assistant for reasoning, text and code" },
  { name: "Python", id: "python", bg: "linear-gradient(145deg,#4584b8,#28557d)", ink: "#ffd94a", about: "Bots, automation and backend services" },
  { name: "Gemini", id: "gemini", bg: "linear-gradient(135deg,#4285f4,#8b6fe0 55%,#d96570)", ink: "#fff", about: "AI features for text, images and live voice" },
  { name: "Kotlin", id: "kotlin", bg: "linear-gradient(145deg,#7f52ff,#c22adf 55%,#ea4b5f)", ink: "#fff", about: "Native Android apps and device features" },
  { name: "React", id: "react", bg: "linear-gradient(145deg,#2b313c,#191d24)", ink: "#61dafb", about: "Reusable interfaces for web applications" },
  { name: "Go", id: "go", bg: "linear-gradient(145deg,#19c3e6,#0088ab)", ink: "#fff", about: "Compact, fast network services" },
  { name: "JavaScript", id: "javascript", bg: "linear-gradient(145deg,#fbe74f,#eccb0d)", ink: "#111", about: "Interactive websites and application logic" },
  { name: "GitHub Copilot", id: "copilot", bg: "linear-gradient(145deg,#8957e5,#3a5bd9)", ink: "#fff", about: "AI suggestions inside the code editor" },
  { name: "Rust", id: "rust", bg: "linear-gradient(145deg,#d9713c,#8f3b17)", ink: "#fff", about: "Memory-safe, high-performance code" },
  { name: "Next.js", id: "nextjs", bg: "linear-gradient(145deg,#2c2c2e,#050505)", ink: "#fff", about: "Fast websites, web apps and search-friendly pages" },
  { name: "React Native", id: "reactnative", bg: "linear-gradient(145deg,#7ae3ff,#33b9e0)", ink: "#10222c", about: "One mobile product for iPhone and Android" },
  { name: "MCP", id: "mcp", bg: "linear-gradient(145deg,#fafafa,#d9d9de)", ink: "#111", about: "Open protocol that connects AI to tools and data" },
  { name: "Java", id: "java", bg: "linear-gradient(145deg,#f5a03a,#d9661a)", ink: "#fff", about: "Cross-platform server and Android code" },
  { name: "Node.js", id: "nodejs", bg: "linear-gradient(145deg,#6bb558,#33692c)", ink: "#fff", about: "Servers, APIs and real-time application logic" },
  { name: "Cursor", id: "cursor", bg: "linear-gradient(145deg,#f4f4f2,#cfcfca)", ink: "#111", about: "AI-first code editor" },
  { name: "Customer Account", id: "account", bg: "linear-gradient(145deg,#ffb84d,#d97706)", ink: "#fff", about: "Personal dashboards, profiles and order history" },
  { name: "Docker", id: "docker", bg: "linear-gradient(145deg,#3fa6f5,#1469c0)", ink: "#fff", about: "Consistent environments for running services" },
  { name: "Hugging Face", id: "huggingface", bg: "linear-gradient(145deg,#ffdc4d,#ffb71e)", ink: "#3a2a12", about: "Open AI models and datasets" },
  { name: "PHP", id: "php", bg: "linear-gradient(145deg,#8f95cf,#4f5b93)", ink: "#fff", about: "Server-side code for websites" },
  { name: "Telegram Stars", id: "stars", bg: "linear-gradient(145deg,#ffc94d,#f08c00)", ink: "#fff", about: "Digital purchases inside Telegram" },
  { name: "Flutter", id: "flutter", bg: "linear-gradient(145deg,#54c5f8,#02569b)", ink: "#fff", about: "One interface codebase for many platforms" },
  { name: "DeepSeek", id: "deepseek", bg: "linear-gradient(145deg,#6f97ff,#3a5be0)", ink: "#fff", about: "Open-weight reasoning models" },
  { name: "Mini Apps", id: "miniapps", bg: "linear-gradient(145deg,#43bdf2,#1c86c4)", ink: "#fff", about: "Interactive applications inside Telegram" },
  { name: "PostgreSQL", id: "postgresql", bg: "linear-gradient(145deg,#4c84c0,#264f7a)", ink: "#fff", about: "Reliable relational databases for application data" },
  { name: "Dart", id: "dart", bg: "linear-gradient(145deg,#2cb7f6,#0b5fae)", ink: "#fff", about: "Language behind Flutter apps" },
  { name: "Perplexity", id: "perplexity", bg: "linear-gradient(145deg,#27a9b8,#0f5964)", ink: "#fff", about: "AI search with cited sources" },
  { name: "Expo", id: "expo", bg: "linear-gradient(145deg,#26263a,#07070f)", ink: "#fff", about: "Mobile builds, releases and over-the-air updates" },
  { name: ".NET", id: "dotnet", bg: "linear-gradient(145deg,#7a4ff0,#4623b0)", ink: "#fff", about: "C# applications and services" },
  { name: "Mistral AI", id: "mistral", bg: "linear-gradient(145deg,#ffb000,#fa3d0f)", ink: "#fff", about: "European open-weight language models" },
  { name: "Railway", id: "railway", bg: "linear-gradient(145deg,#3b2a5c,#120d1c)", ink: "#fff", about: "Hosting applications, services and databases" },
  { name: "HTML5", id: "html5", bg: "linear-gradient(145deg,#f7703f,#d3401a)", ink: "#fff", about: "Accessible structure for modern web pages" },
  { name: "ElevenLabs", id: "elevenlabs", bg: "linear-gradient(145deg,#ffffff,#dcdce0)", ink: "#111", about: "Natural synthetic voices" },
  { name: "SQL", id: "sql", bg: "linear-gradient(145deg,#8a7bff,#4d3fc4)", ink: "#fff", about: "Structured data, queries and reporting" },
  { name: "Three.js", id: "threejs", bg: "linear-gradient(145deg,#33363b,#0c0d0f)", ink: "#fff", about: "3D scenes in the browser" },
  { name: "CSS", id: "css", bg: "linear-gradient(145deg,#8b52c7,#532a80)", ink: "#fff", about: "Responsive layouts, visual design and motion" },
  { name: "Android", id: "android", bg: "linear-gradient(145deg,#52e893,#1fae62)", ink: "#073b20", about: "Apps for Android phones and tablets" },
  { name: "Tailwind CSS", id: "tailwind", bg: "linear-gradient(145deg,#22d3ee,#0787a5)", ink: "#fff", about: "Utility-first interface styling" },
  { name: "App Store", id: "appstore", bg: "linear-gradient(145deg,#2fc0fa,#1668f2)", ink: "#fff", about: "iPhone app distribution and release preparation" },
  { name: "Bash", id: "bash", bg: "linear-gradient(145deg,#3b4a50,#1d262a)", ink: "#6fdc4c", about: "Server scripts and automation" },
  { name: "Vite", id: "vite", bg: "linear-gradient(145deg,#a05bff,#5a3df0)", ink: "#ffdd35", about: "Fast builds for web applications" },
  { name: "Google Play", id: "googleplay", bg: "linear-gradient(145deg,#00c4ff,#00a067)", ink: "#fff", about: "Android app distribution and releases" },
  { name: "Cloudflare", id: "cloudflare", bg: "linear-gradient(145deg,#ffab45,#ee6f12)", ink: "#fff", about: "Domains, protection and fast delivery" },
  { name: "Redis", id: "redis", bg: "linear-gradient(145deg,#ff6355,#c9291b)", ink: "#fff", about: "In-memory cache and queues" },
  { name: "GitHub", id: "github", bg: "linear-gradient(145deg,#3a424d,#161b22)", ink: "#fff", about: "Source code, automated builds and release workflows" },
  { name: "FastAPI", id: "fastapi", bg: "linear-gradient(145deg,#10b3a2,#00695f)", ink: "#fff", about: "Python APIs with automatic validation" },
  { name: "Apple Pay", id: "applepay", bg: "linear-gradient(145deg,#ffffff,#dedee3)", ink: "#000", about: "Fast checkout with Apple devices" },
  { name: "Astro", id: "astro", bg: "linear-gradient(145deg,#ff5d2e,#a21caf 60%,#3b1a78)", ink: "#fff", about: "Lightweight content websites" },
  { name: "Google Pay", id: "googlepay", bg: "linear-gradient(145deg,#ffffff,#dfe3ea)", ink: "#3c4043", about: "Fast checkout with supported Google wallets" },
  { name: "Prisma", id: "prisma", bg: "linear-gradient(145deg,#3d4e69,#1a2333)", ink: "#fff", about: "Typed database access and schema migrations" },
  { name: "WhatsApp", id: "whatsapp", bg: "linear-gradient(145deg,#3fe07a,#12a150)", ink: "#fff", about: "Orders and conversations in WhatsApp" },
  { name: "Visa", id: "visa", bg: "linear-gradient(145deg,#2a3bb5,#12185e)", ink: "#fff", about: "Card payments through a payment provider" },
  { name: "Capacitor", id: "capacitor", bg: "linear-gradient(145deg,#3db0ff,#1178cf)", ink: "#fff", about: "Web applications connected to native mobile features" },
  { name: "Mastercard", id: "mastercard", bg: "linear-gradient(145deg,#35353a,#101013)", ink: "#fff", about: "Card payments through a payment provider" },
  { name: "Supabase", id: "supabase", bg: "linear-gradient(145deg,#2f3a35,#141a17)", ink: "#3ecf8e", about: "Database, sign-in and file storage" },
  { name: "C++", id: "cplusplus", bg: "linear-gradient(145deg,#1f80c4,#00467a)", ink: "#fff", about: "Performance-critical and embedded code" },
  { name: "Online Bookkeeping", id: "books", bg: "linear-gradient(145deg,#2bb594,#0b6e59)", ink: "#fff", about: "Digital records, invoices and business workflows" },
];
