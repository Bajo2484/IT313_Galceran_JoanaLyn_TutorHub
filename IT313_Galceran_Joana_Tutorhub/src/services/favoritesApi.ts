import { supabase } from "./supabase";

export async function getFavorites(): Promise<number[]> {
  const { data, error } = await supabase
    .from("favorites")
    .select("session_id");

  if (error) {
    throw error;
  }

  return data.map((item) => item.session_id);
}

export async function addFavorite(sessionId: number) {
  const { error } = await supabase
    .from("favorites")
    .insert({
      session_id: sessionId,
    });

  if (error) {
    throw error;
  }
}

export async function removeFavorite(sessionId: number) {
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("session_id", sessionId);

  if (error) {
    throw error;
  }
}