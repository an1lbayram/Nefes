"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}>
      {/* Content is mounted only while open, so ids and labels inside never repeat on the page. */}
      {open && (
        <div className="stack">
          <h2 id={titleId} style={{ fontSize: "var(--step-2)" }}>
            {title}
          </h2>
          {children}
        </div>
      )}
    </dialog>
  );
}
