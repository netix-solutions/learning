"use server";
import { getSessionProfile } from "@/lib/auth";
import { readWizard, type WizardBook, type WizardLook } from "@/lib/wizard/spells";

async function call(name: string, args = {}): Promise<WizardBook> {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user || profile?.role !== "student") throw new Error("Please sign in to open your spell book.");
  const { data, error } = await supabase.rpc(name, args);
  const book = error ? null : readWizard(data);
  if (!book) throw new Error("That change could not be saved. Please try again.");
  return book;
}
export async function getMyWizard() { return call("get_my_wizard"); }
/** Pays for a spell, a robe, a hat, a wand or a broom with tokens, once. */
export async function buyMagic(thing: string) { return call("buy_magic", { p_thing: thing }); }
export async function saveWizardLook(look: WizardLook) { return call("set_wizard_look", { p_look: look }); }
/** A book or a chest that was solved stays open. */
export async function openWizardTreasure(treasure: string) { return call("open_wizard_treasure", { p_treasure: treasure }); }
