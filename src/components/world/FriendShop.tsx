"use client";

import { useState } from "react";
import { inviteFriend, restFriend } from "@/app/actions/toys";
import { Avatar } from "@/components/Avatar";
import { GridPager } from "@/components/app/GridPager";
import { ViewTabs } from "@/components/app/ViewTabs";
import { Icon } from "@/components/ui/Icon";
import { Token } from "@/components/ui/Art";
import { WorldDialog } from "@/components/world/WorldDialog";
import { figureFor, hasFigure, MOST_FRIENDS } from "@/lib/journey";
import { pretendToOwn, type Toy, type ToyBook } from "@/lib/toys";

const FAILED = "That didn’t save. Tap it again.";

/** The friends who walk along with a child: up to three at a time, each paid for once with tokens. */
export function FriendShop({ avatar, book, preview, onBook, onMeet, onClose }: {
  avatar: string;
  book: ToyBook;
  preview: boolean;
  /** Something changed: who is along, or what is left to spend. */
  onBook: (book: ToyBook) => void;
  /** A new friend was just added. */
  onMeet: (friend: Toy) => void;
  onClose: () => void;
}) {
  const { balance, along } = book;
  // A child can't walk behind themselves, and some toys have no figure for the 3D world.
  const friends = book.catalog.filter((friend) => hasFigure(friend.image) && figureFor(friend.image) !== figureFor(avatar));
  const mine = friends.filter((friend) => friend.owned);
  const others = friends.filter((friend) => !friend.owned);
  const [view, setView] = useState<"mine" | "shop">(mine.length ? "mine" : "shop");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function change(friend: Toy) {
    if (busy) return;
    setBusy(friend.id); setError("");
    const leaving = along.includes(friend.id);
    try {
      const next = preview ? pretend(book, friend, leaving) : await (leaving ? restFriend : inviteFriend)(friend.id);
      onBook(next);
      if (!friend.owned) onMeet(friend);
    } catch { setError(FAILED); }
    setBusy("");
  }

  return <WorldDialog title="My friends" onClose={onClose}
    say="Friends walk with you in your world. Tap a friend to bring them along, or to let them rest at home. Three friends can come at once. You add new friends with the gold tokens you get for right answers."
    extra={<span className="world-tokens" role="img" aria-label={`${balance} tokens`}><Token size={30} /><strong aria-hidden="true">{balance}</strong></span>}>
    <div className="world-dialog-tabs"><ViewTabs label="Friends" value={view} onChange={setView} tabs={[{ id: "mine", label: "My friends" }, { id: "shop", label: "Add friends" }]} /></div>
    {view === "mine" && !mine.length ? <p className="world-dialog-note">No friends yet. Tap “Add friends” to find one!</p>
      : <GridPager key={view} label={view === "mine" ? "My friends" : "Add friends"} minWidth={112} minHeight={138} maxHeight={210} maxCols={7} gap={8}
        items={view === "mine"
          ? mine.map((friend) => {
            const here = along.includes(friend.id);
            return { key: friend.id, node: <button type="button" className="picture-choice friend-choice" onClick={() => change(friend)} disabled={!!busy} aria-busy={busy === friend.id} aria-pressed={here} aria-label={here ? `${friend.name} is with you` : `Bring ${friend.name} along`}>
              <Avatar id={friend.image} /><span>{friend.name}</span><span className="friend-place">{here ? <><Icon name="check" size={16} /> With you</> : "At home"}</span>
            </button> };
          })
          : others.map((friend) => {
            const short = friend.price - balance;
            return { key: friend.id, node: <button type="button" className="picture-choice toy-for-sale" onClick={() => change(friend)} disabled={!!busy || short > 0} aria-busy={busy === friend.id} aria-label={short > 0 ? `${friend.name}, ${short} more tokens to go` : `Add ${friend.name} for ${friend.price} tokens`}>
              <Avatar id={friend.image} /><span>{friend.name}</span><span className="toy-price"><Token size={20} />{friend.price}</span>
            </button> };
          })} />}
    {view === "shop" && !others.length && <p className="world-dialog-note">Everyone is your friend!</p>}
    {error && <p role="alert">{error}</p>}
  </WorldDialog>;
}

/** What the server would answer, for looking at the screen without an account. */
function pretend(book: ToyBook, friend: Toy, leaving: boolean): ToyBook {
  return { ...pretendToOwn(book, friend), along: leaving ? book.along.filter((id) => id !== friend.id) : [...book.along, friend.id].slice(-MOST_FRIENDS) };
}
