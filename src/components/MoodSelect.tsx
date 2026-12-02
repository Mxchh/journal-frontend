import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./MoodSelect.css";

type MoodSelectProps = {
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

export default function MoodSelect({ value, options, onChange }: MoodSelectProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const menuId = `mood-options-${id}`;

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const openMenu = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = Math.min(rect.width, window.innerWidth - 24);
    const maxHeight = Math.min(240, window.innerHeight - 24);
    const below = window.innerHeight - rect.bottom;
    const above = rect.top;
    const openAbove = below < maxHeight + 12 && above > below;
    const top = openAbove
      ? Math.max(12, rect.top - Math.min(maxHeight, above - 12) - 6)
      : Math.min(rect.bottom + 6, window.innerHeight - maxHeight - 12);
    const left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12);

    setMenuStyle({ top, left, width, maxHeight });
    setIsOpen(true);
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={`mood-select-${id}`}
        className="mood-select-trigger"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !isOpen) {
            event.preventDefault();
            openMenu();
          }
        }}
      >
        <span>{value || "Select a mood"}</span>
        <span className="mood-select-chevron" aria-hidden="true">⌄</span>
      </button>
      {isOpen && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          className="mood-select-options"
          role="listbox"
          aria-labelledby={`mood-select-${id}`}
          style={menuStyle}
        >
          <button
            type="button"
            role="option"
            aria-selected={value === ""}
            className={!value ? "selected" : ""}
            onClick={() => { onChange(""); setIsOpen(false); }}
          >
            Select a mood
          </button>
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={value === option}
              className={value === option ? "selected" : ""}
              onClick={() => { onChange(option); setIsOpen(false); }}
            >
              {option}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}
