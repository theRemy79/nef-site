"use client";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
/** A focusable help button; portal prevents clipping inside horizontally scrolling tables. */
export default function HelpTip({
  label,
  children,
}: {
  label: string;
  children: string;
}) {
  const id = useId(),
    button = useRef<HTMLButtonElement>(null),
    tip = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false),
    [position, setPosition] = useState({ left: 16, top: 16, width: 280 });
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      if (!button.current) return;
      const rect = button.current.getBoundingClientRect(),
        width = Math.min(300, innerWidth - 32),
        height = tip.current?.offsetHeight || 120;
      setPosition({
        width,
        left: Math.max(
          16,
          Math.min(
            rect.left + rect.width / 2 - width / 2,
            innerWidth - width - 16,
          ),
        ),
        top:
          rect.bottom + height + 12 > innerHeight
            ? Math.max(12, rect.top - height - 10)
            : rect.bottom + 10,
      });
    };
    const outside = (e: PointerEvent) => {
      if (
        !button.current?.contains(e.target as Node) &&
        !tip.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        e.stopPropagation();
      }
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <span className="help-tip">
      <button
        ref={button}
        type="button"
        className="help-tip-button"
        aria-label={"Explain " + label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => {
          if (document.activeElement !== button.current) setOpen(false);
        }}
      >
        ?
      </button>
      {open &&
        createPortal(
          <div
            ref={tip}
            id={id}
            role="tooltip"
            className="help-tip-popover"
            style={position}
          >
            <strong>{label}</strong>
            <p>{children}</p>
          </div>,
          document.body,
        )}
    </span>
  );
}
