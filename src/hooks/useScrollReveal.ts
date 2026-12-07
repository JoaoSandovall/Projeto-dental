import { useEffect } from "react";

export function useScrollReveal(routeKey?: unknown) {
  useEffect(() => {
    const revealElements = document.querySelectorAll(".reveal, .stagger-children");
    if (!revealElements.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealElements.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { root: null, rootMargin: "0px", threshold: 0.15 }
    );

    revealElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [routeKey]);
}
