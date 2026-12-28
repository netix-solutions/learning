"use client";

import { useState } from "react";
import { changeAvatar } from "@/app/actions/children";
import { buyToy, wearToy } from "@/app/actions/toys";
import { AVATAR_DEFS, Avatar } from "@/components/Avatar";
import { GridPager } from "@/components/app/GridPager";
import { ViewTabs } from "@/components/app/ViewTabs";
import { Token } from "@/components/ui/Art";
import { WorldDialog } from "@/components/world/WorldDialog";
import type { Character, ToyBox } from "@/lib/toys";

const FAILED = "That didn’t save. Tap it again.";

/** The toys a child can be. Some are free, and the rest are bought once with tokens. */
export function ToyShop({ avatar, toys, preview, onToys, onBecome, onClose }: {
  avatar: string;
  /** Missing when the shop could not be read. */
  toys?: ToyBox;
  preview: boolean;
  onToys: (toys: ToyBox) => void;
  onBecome: (avatar: string, name: string, bought: boolean) => void;
  onClose: () => void;
}) {
  const catalog = toys?.characterCatalog ?? [];
  const owned = toys?.characters ?? [];
  const balance = toys?.balance ?? 0;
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
  const wear = (toy: Character) => change(toy.id, async () => {
    if (!preview) onToys(await wearToy(toy.id));
    onBecome(toy.image, toy.name, false);
  });
  const buy = (toy: Character) => change(toy.id, async () => {
    onToys(preview ? { ...toys!, balance: balance - toy.price, characters: [...owned, toy.id] } : await buyToy(toy.id));
    onBecome(toy.image, toy.name, true);
  });

  const mine = [
    ...[...owned].reverse().flatMap((id) => catalog.filter((toy) => toy.id === id)).map((toy) => ({ id: toy.id, name: toy.name, image: toy.image, pick: () => wear(toy) })),
    ...AVATAR_DEFS.map(({ id, name }) => ({ id, name, image: id, pick: () => free(id, name) })),
  ];
  const wanted = catalog.filter((toy) => !owned.includes(toy.id));

  return <WorldDialog title="My toys" onClose={onClose}
    say="Tap a toy, and that is who you are in your world. The shop has more toys. You buy them with the gold tokens you get for trying questions."
    extra={<span className="world-tokens" role="img" aria-label={`${balance} tokens`}><Token size={30} /><strong aria-hidden="true">{balance}</strong></span>}>
    {catalog.length > 0 && <div className="world-dialog-tabs"><ViewTabs label="Toys" value={view} onChange={setView} tabs={[{ id: "mine", label: "My toys" }, { id: "shop", label: "Toy shop" }]} /></div>}
    <GridPager key={view} label={view === "mine" ? "My toys" : "Toy shop"} minWidth={view === "mine" ? 92 : 112} minHeight={view === "mine" ? 100 : 138} maxHeight={view === "mine" ? 160 : 210} maxCols={7} gap={8}
      items={view === "mine"
        ? mine.map((toy) => ({ key: toy.id, node: <button type="button" className="picture-choice" onClick={toy.pick} disabled={!!busy} aria-busy={busy === toy.id} aria-pressed={avatar === toy.image}><Avatar id={toy.image} /><span>{toy.name}</span></button> }))
        : wanted.map((toy) => {
          const short = toy.price - balance;
          return { key: toy.id, node: <button type="button" className="picture-choice toy-for-sale" onClick={() => buy(toy)} disabled={!!busy || short > 0} aria-busy={busy === toy.id} aria-label={short > 0 ? `${toy.name}, ${short} more tokens to go` : `Buy ${toy.name} for ${toy.price} tokens`}>
            <Avatar id={toy.image} /><span>{toy.name}</span><span className="toy-price"><Token size={20} />{toy.price}</span>
          </button> };
        })} />
    {view === "shop" && !wanted.length && <p className="world-dialog-note">Every toy is yours!</p>}
    {error && <p role="alert">{error}</p>}
  </WorldDialog>;
}
