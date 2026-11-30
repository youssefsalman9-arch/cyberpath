import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!rawUrl || !key) {
    throw new Error("Supabase environment variables are missing.");
  }

  let projectUrl: string;
  try {
    // Supabase clients need the project origin only. If the dashboard's
    // Data API URL (/rest/v1) was copied by mistake, remove that path.
    projectUrl = new URL(rawUrl.trim()).origin;
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL must be a valid HTTPS project URL.");
  }

  if (!projectUrl.startsWith("https://")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL must use HTTPS.");
  }

  return createBrowserClient(projectUrl, key.trim());
}
