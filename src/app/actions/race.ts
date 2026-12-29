"use server";
import { getSessionProfile } from "@/lib/auth";
import { readGarage, type RaceGarage, type RaceLook } from "@/lib/race/parts";

async function call(name: string, args = {}): Promise<RaceGarage> {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user || profile?.role !== "student") throw new Error("Please sign in to open your garage.");
  const { data, error } = await supabase.rpc(name, args);
  const garage = error ? null : readGarage(data);
  if (!garage) throw new Error("That change could not be saved. Please try again.");
  return garage;
}
export async function getMyRaceCar() { return call("get_my_race_car"); }
/** Pays for a part with tokens, once. */
export async function buyRacePart(part: string) { return call("buy_race_part", { p_part: part }); }
export async function saveRaceLook(look: RaceLook) { return call("set_race_look", { p_look: look }); }
/** First place in a cup opens the next one. */
export async function winRaceCup(cup: number) { return call("win_race_cup", { p_cup: cup }); }
