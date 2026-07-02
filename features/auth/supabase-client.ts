import { createBrowserClient } from "@supabase/ssr";

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase environment variables NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set.");
  }
  console.log("SUPABASE URL:", supabaseUrl);
  console.log("SUPABASE KEY:", supabaseAnonKey?.substring(0, 20));
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
};

export const supabase = createClient();
