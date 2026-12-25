import { createClient } from "npm:@supabase/supabase-js@2";

export const OWNER_DISCORD_ID = "1091014946554400829";
export const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
export const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

export const adminDb = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ALLOWED_ORIGINS = new Set([
  "https://ffghuhih.github.io",
  "https://chaoxi-olive.vercel.app",
]);

export function corsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "null",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

export function json(data: unknown, status = 200, req?: Request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...(req ? corsHeaders(req) : {}), "Content-Type": "application/json" },
  });
}

export async function getCaller(req: Request) {
  const auth = req.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("請先登入 Discord 帳號。");
  const client = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: "Bearer " + token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) throw new Error("登入狀態已失效，請重新登入。");
  const user = data.user;
  const identity = user.identities?.find((item: any) => item.provider === "discord");
  const identityData = identity?.identity_data || user.user_metadata || {};
  const discordId = String(
    identity?.provider_id ||
    identityData.provider_id ||
    identityData.sub ||
    identityData.id ||
    ""
  );
  if (!discordId) throw new Error("無法確認 Discord 帳號 ID，請重新登入。");
  const displayName = String(
    identityData.global_name ||
    identityData.username ||
    identityData.preferred_username ||
    identityData.full_name ||
    identityData.name ||
    user.user_metadata?.global_name ||
    user.user_metadata?.username ||
    "Discord 使用者"
  );
  return { user, discordId, displayName };
}

export async function syncProfile(caller: { user: any; discordId: string; displayName: string }) {
  const { data, error } = await adminDb
    .from("studio_profiles")
    .upsert({
      user_id: caller.user.id,
      discord_id: caller.discordId,
      display_name: caller.displayName,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: "user_id" })
    .select("role")
    .single();
  if (error) throw error;
  return data.role === "admin" ? "admin" : caller.discordId === OWNER_DISCORD_ID ? "owner" : "user";
}

export function isOwner(discordId: string) {
  return discordId === OWNER_DISCORD_ID;
}
