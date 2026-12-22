import { getSupabase } from "./supabase";

export async function uploadGigCover(file, userId) {
  if (!file) return null;

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Sirf JPG, PNG ya WebP image upload karo.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image 5 MB se chhoti honi chahiye.");
  }

  const supabase = getSupabase();
  if (!supabase) {
    throw new Error("Supabase client initialize nahi hua.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `${userId || "anon"}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("gig-covers")
    .upload(filePath, file, { upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from("gig-covers").getPublicUrl(filePath);
  return data.publicUrl;
}
