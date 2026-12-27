import { useEffect, useLayoutEffect, useRef } from "react";
import { activateShowcase, showcaseMarkup } from "../templates/showcase.js";
import css from "../templates/showcase.css?inline";
// Rounds the corners of the page in the preview only.
const frameCss =
  ".sc { border-radius: var(--corner); } .sc header { border-radius: var(--corner) var(--corner) 0 0; }";


// Shows the exported page inside the builder. The shadow root keeps its styles apart from the editor's.
export default function ShowcasePreview({ portfolio, theme, accent, sectionOrder, onMove }) {
  const hostRef = useRef(null);
  const shown = useRef(false);
  const move = useRef(onMove);
  move.current = onMove;
  const html = showcaseMarkup(portfolio, theme, accent, sectionOrder, { editing: true });

  useLayoutEffect(() => {
    const host = hostRef.current;
    const root = host.shadowRoot || host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${css}${frameCss}</style>${html}`;
    const stop = activateShowcase(root, shown.current);
    return stop;
  }, [html]);

  // The intro plays once. Later edits update the page without replaying it.
  useEffect(() => {
    const timer = setTimeout(() => (shown.current = true), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const root = hostRef.current.shadowRoot;
    const sectionOf = (event) => event.target.closest?.("[data-section]")?.dataset.section;
    const onClick = (event) => {
      const button = event.target.closest("[data-move]");
      if (button) move.current(sectionOf(event), Number(button.dataset.move));
    };
    const onDragStart = (event) => event.dataTransfer.setData("showcaseSection", sectionOf(event) || "");
    const onDragOver = (event) => event.preventDefault();
    const onDrop = (event) => {
      event.preventDefault();
      const from = event.dataTransfer.getData("showcaseSection");
      const to = sectionOf(event);
      if (from && to) move.current(from, to);
    };
    root.addEventListener("click", onClick);
    root.addEventListener("dragstart", onDragStart);
    root.addEventListener("dragover", onDragOver);
    root.addEventListener("drop", onDrop);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("dragstart", onDragStart);
      root.removeEventListener("dragover", onDragOver);
      root.removeEventListener("drop", onDrop);
    };
  }, []);

  return <div className="showcase-host" ref={hostRef} />;
}
