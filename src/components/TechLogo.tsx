import type { TechItem } from "@/content/tech-icons";

/** Logo of one technology or payment system (24×24, coloured by the plate's --c). */
export function TechLogo({ item }: { item: TechItem }) {
  if (item.d) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={item.d} fill="currentColor" />
      </svg>
    );
  }
  switch (item.custom) {
    case "mastercard":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="8.5" cy="12" r="6.5" fill="#EB001B" />
          <circle cx="15.5" cy="12" r="6.5" fill="#F79E1B" />
          <path d="M12 6.523A6.5 6.5 0 0 1 12 17.477 6.5 6.5 0 0 1 12 6.523Z" fill="#FF5F00" />
        </svg>
      );
    case "stars":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2.2 2.95 6.15 6.75.8-4.98 4.62 1.32 6.68L12 17.1l-6.04 3.35 1.32-6.68L2.3 9.15l6.75-.8Z" fill="currentColor" />
        </svg>
      );
    case "sql":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <ellipse cx="12" cy="5.6" rx="7.4" ry="2.9" />
          <path d="M4.6 5.6v12.8c0 1.6 3.3 2.9 7.4 2.9s7.4-1.3 7.4-2.9V5.6M4.6 12c0 1.6 3.3 2.9 7.4 2.9s7.4-1.3 7.4-2.9" />
        </svg>
      );
    case "account":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4.5" />
          <circle cx="12" cy="10" r="3.1" />
          <path d="M7.2 18c1-2.4 2.8-3.5 4.8-3.5s3.8 1.1 4.8 3.5" />
        </svg>
      );
    case "books":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2.8h12v18.4l-3-1.8-3 1.8-3-1.8-3 1.8Z" />
          <path d="M9 8.2h6M9 12h6M9 15.8h3.6" />
        </svg>
      );
    default:
      return null;
  }
}
