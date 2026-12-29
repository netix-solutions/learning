"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { Icon } from "@/components/ui/Icon";
import { stop } from "@/lib/speech";

export function WorldDialog({ title, say, extra, className = "", children, onClose }: { title: string; say: string; extra?: ReactNode; className?: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { stop(); element?.close(); };
  }, []);
  return <dialog ref={dialog} onCancel={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }} aria-labelledby={id} className={`app-dialog picture-dialog world-dialog ${className}`}>
    <header>
      <h2 id={id}>{title}</h2>
      {extra}
      <SpeakButton id={`world-${title}`} text={say} label="Hear about this" />
      <button type="button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
    </header>
    {children}
  </dialog>;
}
