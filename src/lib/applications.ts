export interface Application {
  name: string;
  email: string;
  department: string;
  year: number;
  domain_preference: string;
  second_preference?: string | null;
  message?: string | null;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const applicationsConfigured = Boolean(url && key);

/** Inserts one row into the Supabase `applications` table (see supabase/schema.sql). */
export async function submitApplication(a: Application): Promise<void> {
  if (!url || !key) {
    throw new Error("Applications aren't connected yet. Add the Supabase keys in .env.local (see README).");
  }
  const res = await fetch(`${url}/rest/v1/applications`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(a),
  });
  if (!res.ok) {
    throw new Error(`The application couldn't be saved (error ${res.status}). Check your connection and try again.`);
  }
}
