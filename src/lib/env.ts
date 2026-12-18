export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  return {
    url,
    key,
    configured: Boolean(url && key),
  };
}

export function getBrapiEnv() {
  const key = process.env.BRAPI_API_KEY?.trim();
  return {
    key,
    configured: Boolean(key),
  };
}
