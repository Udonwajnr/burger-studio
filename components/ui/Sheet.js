"use client";

import { useEffect, useRef } from "react";

/** Side panel on a native dialog, which gives us focus trapping and Escape for free. */
export function Sheet({ open, onClose, label, className = "", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`sheet ${className}`}
    >
      {children}
    </dialog>
  );
}
