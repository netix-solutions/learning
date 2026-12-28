"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { changeAvatar } from "@/app/actions/children";
import { AVATAR_DEFS, Avatar, FREE_AVATARS } from "@/components/Avatar";
import { GridPager } from "@/components/app/GridPager";
import { Icon } from "@/components/ui/Icon";
import { playSound } from "@/lib/sound";

/**
 * A child's picture that opens the free pictures when tapped. The rest are in the toy shop. One tap on a new
 * picture saves it and closes. Pass `child` when a parent is choosing for them.
 */
export function AvatarChanger({ avatar, child, className = "" }: { avatar: string; child?: { id: string; name: string }; className?: string }) {
  const [open, setOpen] = useState(false);
  // Show a saved picture right away, and follow the server whenever it sends a different one.
  const [shown, setShown] = useState(avatar);
  const [fromServer, setFromServer] = useState(avatar);
  if (avatar !== fromServer) {
    setFromServer(avatar);
    setShown(avatar);
  }
  return (
    <>
      <button type="button" className={`avatar-changer ${className}`} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={child ? `Change ${child.name}’s picture` : "Change my picture"}>
        <Avatar id={shown} />
        <span className="avatar-changer-badge"><Icon name="pencil" size={14} /></span>
      </button>
      {open && <PictureDialog avatar={shown} child={child} onSaved={setShown} onClose={() => setOpen(false)} />}
    </>
  );
}

function PictureDialog({ avatar, child, onSaved, onClose }: { avatar: string; child?: { id: string; name: string }; onSaved: (id: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [picked, setPicked] = useState(avatar);
  const [busy, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function pick(id: string) {
    if (busy) return;
    if (id === avatar) return onClose();
    setPicked(id);
    setError(null);
    startSaving(async () => {
      const result = await changeAvatar(id, child?.id).catch(() => ({ error: "That picture could not be saved. Please try again." }));
      if (result.error) {
        setPicked(avatar);
        setError(result.error);
        return;
      }
      playSound("hop");
      onSaved(id);
      onClose();
    });
  }

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby={titleId} className="app-dialog picture-dialog is-short">
      <header>
        <h2 id={titleId}>{child ? `Pick a picture for ${child.name}` : "Pick your picture"}</h2>
        <button type="button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
      </header>
      <GridPager
        label="Pictures"
        minWidth={84}
        minHeight={92}
        maxHeight={220}
        maxCols={4}
        gap={8}
        items={AVATAR_DEFS.filter((a) => FREE_AVATARS.includes(a.id)).map((a) => ({
          key: a.id,
          node: (
            <button type="button" className="picture-choice" onClick={() => pick(a.id)} disabled={busy} aria-pressed={picked === a.id}>
              <Avatar id={a.id} />
              <span>{a.name}</span>
            </button>
          ),
        }))}
      />
      {error && <p role="alert">{error}</p>}
      {child ? <p className="picture-more">{child.name} can earn more toys by practicing.</p>
        : <Link href="/world" className="btn-pop picture-more"><Icon name="world" size={24} /> More toys in my world</Link>}
    </dialog>
  );
}
