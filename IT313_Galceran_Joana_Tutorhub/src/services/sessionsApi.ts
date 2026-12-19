
import { supabase } from "./supabase";

export async function getSessions() {
  const { data, error } = await supabase
    .from("sessions")
    .select("*");

  if (error) {
    throw error;
  }

  return data;
}
