"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { getPlayers, leaveForNextKid, switchToSibling, type Player } from "@/app/actions/auth";
import { Avatar } from "@/components/Avatar";
import { FitBox } from "@/components/app/FitBox";
import { GrownUpForm } from "@/components/SwitchToParentButton";
import { Icon } from "@/components/ui/Icon";

/**
 * Hands the device to someone else in the family: a brother or sister with one tap
 * where a grown-up has opened it for them, or the grown-up with their password.
 */
export function SwitchPlayerButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn-pop switch-player" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Switch player">
        <Icon name="users" size={22} />
        <span>Switch</span>
      </button>
      {open && createPortal(<PlayersDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

const TRY_AGAIN = "That didn’t work. Check your internet and try again.";

function PlayersDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [family, setFamily] = useState<{ me: string; players: Player[] } | null>(null);
  const [ready, setReady] = useState(false);
  const [grownUp, setGrownUp] = useState(false);
  const [going, setGoing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    let gone = false;
    getPlayers().then(
      (found) => { if (!gone) { setFamily(found); setReady(true); } },
      () => { if (!gone) setError(TRY_AGAIN); },
    );
    return () => { gone = true; element?.close(); };
  }, []);

  /** A full page load, so the next child starts with nothing of the last one's. */
  function go(id: string, act: () => Promise<string | null>, to: string) {
    if (going) return;
    setGoing(id);
    setError(null);
    start(async () => {
      const problem = await act().catch(() => TRY_AGAIN);
      if (!problem) return window.location.assign(to);
      setError(problem);
      setGoing(null);
    });
  }

  return (
    <dialog ref={dialog} onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget && !going) onClose(); }} aria-labelledby={titleId} className="app-dialog players-dialog">
      <FitBox hug min={0.4} className="dialog-fit" innerClassName="app-dialog-card">
        <h2 id={titleId}>{grownUp ? "Grown-ups only" : "Who’s playing?"}</h2>
        {grownUp ? (
          <GrownUpForm onCancel={() => setGrownUp(false)} cancel="Back" />
        ) : (
          <>
            <div className="players-grid" aria-busy={!ready}>
              {family?.players.map((player) => {
                const me = player.id === family.me;
                return (
                  <button key={player.id} type="button" className="player" aria-current={me || undefined} data-busy={going === player.id} disabled={!!going}
                    onClick={() => (me ? onClose() : go(player.id, async () => (await switchToSibling(player.id)).error, "/home"))}>
                    <span className="player-picture"><Avatar id={player.avatar} /></span>
                    <span>{going === player.id ? "Opening…" : player.name}</span>
                  </button>
                );
              })}
              {ready && !family && (
                <button type="button" className="player" data-busy={going === "kid"} disabled={!!going} onClick={() => go("kid", async () => { await leaveForNextKid(); return null; }, "/kids")}>
                  <span className="player-picture"><Icon name="smile" size={44} /></span>
                  <span>{going === "kid" ? "Opening…" : "Another kid"}</span>
                </button>
              )}
              <button type="button" className="player" disabled={!!going} onClick={() => setGrownUp(true)}>
                <span className="player-picture"><Icon name="lock" size={40} /></span>
                <span>Grown-up</span>
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            <button type="button" className="btn-pop players-close" onClick={onClose} disabled={!!going}>Keep playing</button>
          </>
        )}
      </FitBox>
    </dialog>
  );
}
