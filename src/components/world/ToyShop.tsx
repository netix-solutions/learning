"use client";

import { useState } from "react";
import { changeAvatar } from "@/app/actions/children";
import { becomeToy } from "@/app/actions/toys";
import { AVATAR_DEFS, Avatar, FREE_AVATARS } from "@/components/Avatar";
import { GridPager } from "@/components/app/GridPager";
import { ViewTabs } from "@/components/app/ViewTabs";
import { Token } from "@/components/ui/Art";
import { WorldDialog } from "@/components/world/WorldDialog";
import { avatarOf, pretendToOwn, type Toy, type ToyBook } from "@/lib/toys";

const FAILED = "That didn’t save. Tap it again.";

/** The toys a child can be. A few are free, and the rest are bought once with tokens. */
export function ToyShop({ avatar, book, preview, onBook, onBecome, onClose }: {
  avatar: string;
  /** Missing when the shop could not be read. */
  book?: ToyBook;
  preview: boolean;
  onBook: (book: ToyBook) => void;
  onBecome: (avatar: string, name: string, bought: boolean) => void;
  onClose: () => void;
}) {
  const balance = book?.balance ?? 0;
  const starters = AVATAR_DEFS.filter(({ id }) => FREE_AVATARS.includes(id));
  const catalog = book?.catalog.filter((toy) => !FREE_AVATARS.includes(avatarOf(toy))) ?? [];
  const [view, setView] = useState<"mine" | "shop">("mine");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function change(id: string, action: () => Promise<void>) {
    if (busy) return;
    setBusy(id); setError("");
    try { await action(); } catch { setError(FAILED); setBusy(""); }
  }
  const free = (id: string, name: string) => change(id, async () => {
    if (!preview && (await changeAvatar(id)).error) throw new Error(FAILED);
    onBecome(id, name, false);
  });
  const become = (toy: Toy) => change(toy.id, async () => {
    onBook(preview ? pretendToOwn(book!, toy) : await becomeToy(toy.id));
    onBecome(avatarOf(toy), toy.name, !toy.owned);
  });

  const mine = [
    ...catalog.filter((toy) => toy.owned).map((toy) => ({ id: toy.id, name: toy.name, image: avatarOf(toy), pick: () => become(toy) })),
    ...starters.map(({ id, name }) => ({ id, name, image: id, pick: () => free(id, name) })),
  ];
  const wanted = catalog.filter((toy) => !toy.owned);

  return <WorldDialog title="My toys" onClose={onClose}
    say="Tap a toy, and that is who you are in your world. You can bring your toys along as friends, too. The shop has more toys. You buy them with the gold tokens you get for right answers."
    extra={<span className="world-tokens" role="img" aria-label={`${balance} tokens`}><Token size={30} /><strong aria-hidden="true">{balance}</strong></span>}>
    {catalog.length > 0 && <div className="world-dialog-tabs"><ViewTabs label="Toys" value={view} onChange={setView} tabs={[{ id: "mine", label: "My toys" }, { id: "shop", label: "Toy shop" }]} /></div>}
    <GridPager key={view} label={view === "mine" ? "My toys" : "Toy shop"} minWidth={view === "mine" ? 92 : 112} minHeight={view === "mine" ? 100 : 138} maxHeight={view === "mine" ? 160 : 210} maxCols={7} gap={8}
      items={view === "mine"
        ? mine.map((toy) => ({ key: toy.id, node: <button type="button" className="picture-choice friend-choice" onClick={toy.pick} disabled={!!busy} aria-busy={busy === toy.id} aria-pressed={avatar === toy.image}><Avatar id={toy.image} /><span>{toy.name}</span></button> }))
        : wanted.map((toy) => {
          const short = toy.price - balance;
          return { key: toy.id, node: <button type="button" className="picture-choice toy-for-sale" onClick={() => become(toy)} disabled={!!busy || short > 0} aria-busy={busy === toy.id} aria-label={short > 0 ? `${toy.name}, ${short} more tokens to go` : `Buy ${toy.name} for ${toy.price} tokens`}>
            <Avatar id={toy.image} /><span>{toy.name}</span><span className="toy-price"><Token size={20} />{toy.price}</span>
          </button> };
        })} />
    {view === "shop" && !wanted.length && <p className="world-dialog-note">Every toy is yours!</p>}
    {error && <p role="alert">{error}</p>}
  </WorldDialog>;
}
