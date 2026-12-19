import { supabase } from "./supabase";

export async function createBooking(
  userId: string,
  sessionId: number,
  studentId: string,
  topic: string
) {
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      user_id: userId,
      session_id: sessionId,
      student_id: studentId,
      topic: topic,
      checked_in: false,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getMyBookings() {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      sessions (*)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

export async function cancelBooking(bookingId: number) {
  const { data, error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId)
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data;
}