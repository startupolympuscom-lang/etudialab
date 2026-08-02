import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Browser-side Supabase client. Uses the public anon key only — safe for client components. */
export const createClient = () =>
  createBrowserClient<Database>(supabaseUrl, supabaseKey);
