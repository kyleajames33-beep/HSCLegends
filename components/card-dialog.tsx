'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export default function CardDialog({ children, label, onDismiss, dismissInside = false }: {
  children: ReactNode;
  label: string;
  onDismiss: () => void;
  dismissInside?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={label}
      className="m-auto max-h-[95dvh] max-w-[94vw] overflow-y-auto overscroll-contain rounded-3xl bg-transparent p-3 text-ink backdrop:bg-ink/85 backdrop:backdrop-blur-sm"
      onCancel={e => { e.preventDefault(); onDismiss(); }}
      onClick={e => { if (dismissInside || e.target === e.currentTarget) onDismiss(); }}>
      {children}
    </dialog>
  );
}
