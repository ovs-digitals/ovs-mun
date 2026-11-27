import { useEffect } from "react";

// Adds the "in" class to every .reveal (and .steps) element when it scrolls into view.
// Pass a value that changes (like the page path) to re-scan after navigation.
export default function useReveal(dep) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll("[data-stagger]").forEach((g) =>
      g.querySelectorAll(".reveal").forEach((c, i) => (c.style.transitionDelay = i * 0.1 + "s"))
    );
    document.querySelectorAll(".reveal:not(.in), .steps:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}
