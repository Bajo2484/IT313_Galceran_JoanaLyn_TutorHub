import { decode } from "base64-arraybuffer";
import { supabase } from "./supabase";

export async function uploadProfilePhoto(
  userId: string,
  base64: string
) {
  const path = `${userId}/avatar.jpg`;

  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, decode(base64), {
      contentType: "image/jpeg",
      upsert: true,
      cacheControl: "0",
    });

  if (error) {
    throw error;
  }

  return path;
}

export async function getProfilePhotoPath(userId: string) {
  const { data, error } = await supabase.storage
    .from("avatars")
    .list(userId, {
      search: "avatar.jpg",
    });

  if (error) {
    throw error;
  }

  const avatar = data.find(
    (item) => item.name === "avatar.jpg"
  );

  return avatar ? `${userId}/avatar.jpg` : null;
}

export async function getProfilePhotoUrl(path: string) {
  const { data, error } = await supabase.storage
    .from("avatars")
    .createSignedUrl(path, 3600);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}