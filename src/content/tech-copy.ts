export type TechCategory =
  | "mobile" | "web" | "backend" | "data" | "ai"
  | "infra" | "bots" | "payments" | "business";

/** The owner requested English logos and names on every language version (22.12.2026). */
export const TECH_COPY = {
  hint: "Select a technology to explore what it brings to your project",
  pause: "Pause",
  play: "Auto-scroll",
  descriptions: {
    "Swift": "Native iPhone apps and Apple device features",
    "Kotlin": "Native Android apps and device features",
    "React Native": "One mobile product for iPhone and Android",
    "Expo": "Mobile builds, releases and over-the-air updates",
    "TypeScript": "Typed code for maintainable apps and websites",
    "JavaScript": "Interactive websites and application logic",
    "React": "Reusable interfaces for web applications",
    "Next.js": "Fast websites, web apps and search-friendly pages",
    "Node.js": "Servers, APIs and real-time application logic",
    "Python": "Bots, automation and backend services",
    "SQL": "Structured data, queries and reporting",
    "Mini Apps": "Interactive applications inside Telegram",
    "Telegram Stars": "Digital purchases inside Telegram",
    "Apple Pay": "Fast checkout with Apple devices",
    "Google Pay": "Fast checkout with supported Google wallets",
    "Visa": "Card payments through a payment provider",
    "Mastercard": "Card payments through a payment provider",
    "Customer Account": "Personal dashboards, profiles and order history",
    "Online Bookkeeping": "Digital records, invoices and business workflows",
    "Gemini": "AI features for text, images and live voice",
    "Railway": "Hosting applications, services and databases",
    "GitHub": "Source code, automated builds and release workflows",
    "PostgreSQL": "Reliable relational databases for application data",
    "Docker": "Consistent environments for running services",
    "HTML5": "Accessible structure for modern web pages",
    "CSS": "Responsive layouts, visual design and motion",
    "Capacitor": "Web applications connected to native mobile features",
    "Prisma": "Typed database access and schema migrations",
    "App Store": "iPhone app distribution and release preparation",
  } as Record<string, string>,
};
