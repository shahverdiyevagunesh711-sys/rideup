import { createClient } from "@supabase/supabase-js";

// Cookie-free client for public (anonymous) reads and visitor inserts.
// Uses only the publishable key; Row Level Security decides what is visible.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
