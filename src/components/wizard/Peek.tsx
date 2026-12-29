"use client";
import { useEffect, useRef } from "react";
export function Peek({ avatar }: { avatar: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let w: { close(): void } | null = null;
    import("@/lib/wizard/run").then(({ openWizardWorld }) => { w = openWizardWorld(host.current!, { avatar, look: { robe: "blue", hat: "point", wand: "twig", broom: "straw" }, opened: [], onReady: () => {}, onEvent: () => {}, onStatus: () => {} }); });
    return () => w?.close();
  }, [avatar]);
  return <div ref={host} style={{ position: "fixed", inset: 0 }} />;
}
