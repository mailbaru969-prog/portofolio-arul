import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { GuestbookComment } from "@/data/portfolioData";

/**
 * ============================================================================
 * KONFIGURASI SUPABASE SIAP PAKAI (GUESTBOOK & CONTACT FORM)
 * ============================================================================
 * 1. Salin file `.env.example` menjadi `.env.local`
 * 2. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY
 * 3. Jalankan SQL berikut di Supabase SQL Editor:
 *
 * -- Tabel Komentar (Guestbook)
 * CREATE TABLE IF NOT EXISTS public.portfolio_comments (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   name TEXT NOT NULL CHECK (char_length(name) <= 30),
 *   content TEXT NOT NULL CHECK (char_length(content) <= 200),
 *   profile_image_url TEXT,
 *   is_pinned BOOLEAN DEFAULT FALSE,
 *   created_at TIMESTAMPTZ DEFAULT now() NOT NULL
 * );
 *
 * ALTER TABLE public.portfolio_comments ENABLE ROW LEVEL SECURITY;
 * CREATE POLICY "Public read comments" ON public.portfolio_comments FOR SELECT USING (true);
 * CREATE POLICY "Public insert comments" ON public.portfolio_comments FOR INSERT WITH CHECK (true);
 *
 * -- Storage Bucket untuk Foto Profil Komentar
 * -- Buat bucket publik bernama `comment-avatars` di Supabase Storage
 * -- dan izinkan policy SELECT & INSERT untuk anon/public.
 *
 * -- (Opsional) Tabel Pesan Form Kontak
 * CREATE TABLE IF NOT EXISTS public.contact_messages (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   name TEXT NOT NULL,
 *   email TEXT NOT NULL,
 *   message TEXT NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT now() NOT NULL
 * );
 *
 * ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
 * CREATE POLICY "Public insert contact" ON public.contact_messages FOR INSERT WITH CHECK (true);
 * ============================================================================
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes("your-project-ref") &&
    !supabaseAnonKey.includes("your-public-anon-key")
);

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseInstance;
}

/**
 * Mengambil seluruh komentar dari tabel `portfolio_comments`
 * (diurutkan berdasarkan pinned dulu, lalu terbaru).
 */
export async function fetchCommentsFromSupabase(): Promise<
  GuestbookComment[] | null
> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from("portfolio_comments")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[Supabase] Gagal memuat komentar:", error.message);
    return null;
  }

  return (data ?? []) as GuestbookComment[];
}

/**
 * Mengunggah foto profil komentar ke Supabase Storage bucket `comment-avatars`
 * dan mengembalikan URL publiknya.
 */
export async function uploadCommentAvatarToSupabase(
  file: File
): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const fileExt = file.name.split(".").pop() || "png";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${fileExt}`;
  const filePath = `avatars/${fileName}`;

  const { error: uploadError } = await client.storage
    .from("comment-avatars")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    console.error("[Supabase] Gagal upload avatar:", uploadError.message);
    return null;
  }

  const { data } = client.storage.from("comment-avatars").getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Menyimpan komentar baru ke tabel `portfolio_comments`.
 */
export async function createCommentInSupabase(payload: {
  name: string;
  content: string;
  profile_image_url: string | null;
}): Promise<GuestbookComment | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from("portfolio_comments")
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error("[Supabase] Gagal menyimpan komentar:", error.message);
    return null;
  }

  return data as GuestbookComment;
}

/**
 * Menyimpan pesan dari Contact Form ke tabel `contact_messages`.
 */
export async function submitContactMessageToSupabase(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from("contact_messages").insert([payload]);
  if (error) {
    console.error("[Supabase] Gagal mengirim pesan kontak:", error.message);
    return false;
  }

  return true;
}
