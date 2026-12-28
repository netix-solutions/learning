"use server";
import { getSessionProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ToyBook } from "@/lib/toys";

async function call(name: string, args = {}): Promise<ToyBook> {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user || profile?.role !== "student") throw new Error("Please sign in to open your toys.");
  const { data, error } = await supabase.rpc(name, args);
  if (error || !data) throw new Error("That change could not be saved. Please try again.");
  return data as ToyBook;
}
export async function getMyToys() { return call("get_my_friends"); }
/** Play as a toy. A new one is paid for with tokens first. */
export async function becomeToy(toy: string) { return call("become_toy", { p_toy: toy }); }
/** Brings a toy along as a friend. A new one is paid for with tokens first. */
export async function inviteFriend(friend: string) { return call("invite_friend", { p_friend: friend }); }
export async function restFriend(friend: string) { return call("rest_friend", { p_friend: friend }); }

/** Pictures of the friends who walk along with the signed-in child. None when they can't be read, so practice always opens. */
export async function getFriendsAlong(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("friends_along").select("item:shop_items(image_url)").order("since");
  if (error) return [];
  return (data as unknown as { item: { image_url: string } | null }[]).flatMap((row) => row.item?.image_url ?? []);
}
