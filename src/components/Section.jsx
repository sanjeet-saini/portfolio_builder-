import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";

// Reusable wrapper for each portfolio preview section.
// Drag it with a mouse, or use the arrow buttons on touch screens and keyboards.
export default function Section({ id, title, children, onDragStart, onDragOver, onDrop, onMoveUp, onMoveDown }) {
  return (
    <section
      className="portfolio-section"
      style={{ "--section-name": `section-${id}` }}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <div className="section-toolbar">
        <span className="drag-handle" title={`Drag ${title}`}>
          <GripVertical size={17} aria-hidden="true" />
        </span>
        <span>{title}</span>
        <span className="section-moves">
          <button aria-label={`Move ${title} up`} disabled={!onMoveUp} onClick={onMoveUp}>
            <ArrowUp size={16} />
          </button>
          <button aria-label={`Move ${title} down`} disabled={!onMoveDown} onClick={onMoveDown}>
            <ArrowDown size={16} />
          </button>
        </span>
      </div>
      <div className={`section-content section-${id}`}>{children}</div>
    </section>
  );
}
