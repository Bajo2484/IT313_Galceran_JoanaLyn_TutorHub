
import { supabase } from "./supabase";

export async function checkInBooking(bookingId: number) {
  const { data, error } = await supabase
    .from("bookings")
    .update({ checked_in: true })
    .eq("id", bookingId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
