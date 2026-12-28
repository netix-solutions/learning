"use server";
import { atStep, readProgress, type Progress } from "@/lib/journey";
import { createClient } from "@/lib/supabase/server";

/** How far the signed-in child is along the trail. The start when it can't be read, so practice always opens. */
export async function getMyJourney(): Promise<Progress> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_journey");
  return (!error && readProgress(data)) || atStep(0);
}
