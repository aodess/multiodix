"use client";

import { useEffect } from "react";

/** Scroll-in reveal for `.reveal` elements and the pointer glow on app cards. */
export function Effects() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>(".reveal");
    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io?.unobserve(e.target);
            }
          }
        },
        { threshold: 0.12 },
      );
      items.forEach((el) => io!.observe(el));
    } else {
      items.forEach((el) => el.classList.add("in"));
    }

    const cards = document.querySelectorAll<HTMLElement>(".app");
    const move = (e: PointerEvent) => {
      const card = e.currentTarget as HTMLElement;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    cards.forEach((c) => c.addEventListener("pointermove", move));

    return () => {
      io?.disconnect();
      cards.forEach((c) => c.removeEventListener("pointermove", move));
    };
  }, []);
  return null;
}
