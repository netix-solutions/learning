"use server";
import { createClient } from "@/lib/supabase/server";
import { readWorldTime, type WorldTime } from "@/lib/world-time";

/** Time the signed-in child has left in My World. Null when it can't be read, so the world always opens. */
export async function getWorldTime(): Promise<WorldTime | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("world_time");
  return error ? null : readWorldTime(data);
}
