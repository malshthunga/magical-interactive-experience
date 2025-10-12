"use client";
import { useEffect } from "react";

export default function Modal({
  open,
  onClose,
  title,
  children,
  backdropClassName = "fixed inset-0 bg-black/55",
  containerClassName = "fixed inset-0 flex items-center justify-center p-4",
  cardClassName,
  headerClassName,
  closeClassName,
  closeButtonClassName,
  titleClassName,
  bodyClassName,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={backdropClassName} aria-hidden="true">
      <div
        className={containerClassName}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={onClose}
      >
        <div className={cardClassName} onClick={(e) => e.stopPropagation()}>
          <div className={headerClassName}>
            <div className={closeClassName}>
              <button
                type="button"
                className={closeButtonClassName}
                aria-label="Close"
                onClick={onClose}
              >
                ✕
              </button>
            </div>
            <div className={titleClassName}>{title}</div>
          </div>
          <div className={bodyClassName}>{children}</div>
        </div>
      </div>
    </div>
  );
}
