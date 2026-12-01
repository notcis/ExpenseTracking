const PLACEHOLDER_KEYS = new Set([
  "",
  "your_supabase_anon_key_here",
  "replace_me",
]);

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const supabaseKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  ""
).trim();

const isSupabaseConfigured =
  isValidHttpUrl(supabaseUrl) && !PLACEHOLDER_KEYS.has(supabaseKey);

export const env = {
  supabaseUrl,
  supabaseKey,
  isSupabaseConfigured,
} as const;
