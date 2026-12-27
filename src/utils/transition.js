import { flushSync } from "react-dom";

// Animates a state change with the browser's View Transitions API.
// kind "theme" reveals the new theme in a circle from the click; "order" slides sections to their new place.
export function withTransition(kind, update, event) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) {
    update();
    return;
  }

  const root = document.documentElement;
  if (event) {
    const stage = document.querySelector(".stage").getBoundingClientRect();
    root.style.setProperty("--reveal-x", `${event.clientX - stage.left}px`);
    root.style.setProperty("--reveal-y", `${event.clientY - stage.top}px`);
  }

  root.dataset.transition = kind;
  const transition = document.startViewTransition(() => flushSync(update));
  transition.finished.finally(() => delete root.dataset.transition);
}
