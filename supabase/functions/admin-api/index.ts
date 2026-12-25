import { adminDb, corsHeaders, getCaller, isOwner, json, syncProfile } from "../_shared/core.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  const reply = (data: unknown, status = 200) => json(data, status, req);
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const caller = await getCaller(req);
    const role = await syncProfile(caller);
    const body = await req.json();
    const action = String(body.action || "myRole");

    if (action === "myRole") return reply({ role });

    if (action === "quizStatus") {
      const opensAt = "2026-12-11T10:00:00.000Z";
      const { data: latest, error } = await adminDb.from("quiz_attempts")
        .select("submitted_at").eq("user_id", caller.user.id)
        .order("submitted_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      const openTime = new Date(opensAt).getTime();
      const cooldownTime = latest ? new Date(latest.submitted_at).getTime() + 24 * 60 * 60 * 1000 : 0;
      const bypassOpen = role === "admin" || role === "owner";
      const nextAllowed = Math.max(bypassOpen ? 0 : openTime, cooldownTime);
      const now = Date.now();
      return reply({
        role, opens_at: opensAt,
        next_available_at: nextAllowed > now ? new Date(nextAllowed).toISOString() : null,
        can_start: now >= nextAllowed,
        block_reason: now < cooldownTime ? "cooldown" : (!bypassOpen && now < openTime ? "not_open" : null),
      });
    }

    if (action === "verifyGuild") {
      const guildId = String(body.guild_id || "");
      const allowedGuilds: Record<string, string> = {
        "1335338341847269426": "潮汐工作室",
        "1279078049035321398": "南迴鐵路模擬器",
      };
      if (!allowedGuilds[guildId]) return reply({ error: "不支援的伺服器。" }, 400);
      const providerToken = String(body.provider_access_token || "");
      if (!providerToken) {
        return reply({ error: "找不到 Discord 授權。請登出後重新登入並同意伺服器成員查詢權限。" }, 401);
      }
      const response = await fetch("https://discord.com/api/v10/users/@me/guilds/" + guildId + "/member", {
        headers: { Authorization: "Bearer " + providerToken },
      });
      if (response.status === 404) return reply({ member: false, guild_name: allowedGuilds[guildId] });
      if (response.status === 401 || response.status === 403) {
        return reply({ error: "Discord 授權已失效或缺少成員查詢權限，請重新登入並授權。" }, 401);
      }
      if (!response.ok) {
        console.error("Discord guild membership check failed:", response.status);
        return reply({ error: "暫時無法確認伺服器成員資格，請稍後重試。" }, 502);
      }
      return reply({ member: true, guild_name: allowedGuilds[guildId] });
    }

    if (action === "myAttempt") {
      const attemptId = String(body.attempt_id || "");
      if (!attemptId) return reply({ error: "缺少測驗紀錄 ID。" }, 400);
      const { data, error } = await adminDb
        .from("quiz_attempts")
        .select("id,category,level,correct_count,total_questions,score,submitted_at,sheet_synced")
        .eq("id", attemptId)
        .eq("user_id", caller.user.id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return reply({ error: "找不到這筆作答結果。" }, 404);
      return reply({ role, attempt: data });
    }

    if (role !== "owner" && role !== "admin") {
      return reply({ error: "此頁面只開放給 Owner 與 Admin。" }, 403);
    }

    if (action === "dashboard") {
      const [usersResult, attemptsResult] = await Promise.all([
        adminDb.from("studio_profiles")
          .select("discord_id,display_name,role,created_at,last_seen_at")
          .order("last_seen_at", { ascending: false })
          .limit(1000),
        adminDb.from("quiz_attempts")
          .select("id,discord_id,display_name,category,level,correct_count,total_questions,score,submitted_at,sheet_synced,violation_count")
          .order("submitted_at", { ascending: false })
          .limit(1000),
      ]);
      if (usersResult.error) throw usersResult.error;
      if (attemptsResult.error) throw attemptsResult.error;
      return reply({ role, users: usersResult.data || [], attempts: attemptsResult.data || [] });
    }

    if (action === "attemptDetails") {
      const attemptId = String(body.attempt_id || "");
      if (!attemptId) return reply({ error: "缺少測驗紀錄 ID。" }, 400);
      const [attemptResult, answersResult] = await Promise.all([
        adminDb.from("quiz_attempts").select("*").eq("id", attemptId).maybeSingle(),
        adminDb.from("quiz_answers")
          .select("question_id,question_text,selected_answer,correct_answer,is_correct,points_earned,points_possible")
          .eq("attempt_id", attemptId)
          .order("id", { ascending: true }),
      ]);
      if (attemptResult.error) throw attemptResult.error;
      if (answersResult.error) throw answersResult.error;
      if (!attemptResult.data) return reply({ error: "找不到這筆測驗紀錄。" }, 404);
      return reply({ role, attempt: attemptResult.data, answers: answersResult.data || [] });
    }

    if (action === "setAdmin") {
      if (!isOwner(caller.discordId)) return reply({ error: "只有 Owner 可以調整 Admin 權限。" }, 403);
      const discordId = String(body.discord_id || "").trim();
      const enabled = body.enabled === true;
      if (!discordId || discordId === "1091014946554400829") {
        return reply({ error: "不能變更 Owner 權限。" }, 400);
      }
      const { data: profile, error: profileError } = await adminDb
        .from("studio_profiles").select("user_id,discord_id").eq("discord_id", discordId).maybeSingle();
      if (profileError) throw profileError;
      if (!profile) return reply({ error: "此使用者尚未登入網站，無法授權。" }, 404);
      const { error } = await adminDb.from("studio_profiles")
        .update({ role: enabled ? "admin" : "user" })
        .eq("user_id", profile.user_id);
      if (error) throw error;
      return reply({ role, discord_id: discordId, updated_role: enabled ? "admin" : "user" });
    }

    return reply({ error: "未知管理操作。" }, 400);
  } catch (err) {
    console.error("admin-api:", err);
    return reply({ error: err instanceof Error ? err.message : "管理操作失敗。" }, 500);
  }
});