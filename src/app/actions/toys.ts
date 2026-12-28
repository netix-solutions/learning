"use server";
import { getSessionProfile } from "@/lib/auth";
import type { ToyBox } from "@/lib/toys";

async function call(name: string, args = {}): Promise<ToyBox> {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user || profile?.role !== "student") throw new Error("Please sign in to open your toys.");
  const { data, error } = await supabase.rpc(name, args);
  if (error || !data) throw new Error("That change could not be saved. Please try again.");
  const { balance, characterCatalog, characters } = data as ToyBox;
  return { balance, characterCatalog, characters };
}
// The database keeps the first name of this function, from when tokens bought train cars.
export async function getMyToys() { return call("get_my_train"); }
export async function buyToy(character: string) { return call("buy_character", { p_character: character }); }
/** Become a toy the child owns. */
export async function wearToy(character: string) { return call("wear_character", { p_character: character }); }
