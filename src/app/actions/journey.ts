"use server";
import { createClient } from "@/lib/supabase/server";

/** How far the signed-in child is along the trail. Zero when it can't be read, so practice always opens. */
export async function getMySteps(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_journey");
  const steps = error ? 0 : Number((data as { steps?: number } | null)?.steps);
  return Number.isFinite(steps) ? steps : 0;
}
