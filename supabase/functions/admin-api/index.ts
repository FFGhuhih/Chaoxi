import { adminDb, corsHeaders, getCaller, isOwner, json, syncProfile } from "./core.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  const reply = (data: unknown, status = 200) => json(data, status, req);
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  let requestAction = "unknown";
  try {
    const body = await req.json();
    const action = String(body.action || "myRole");
    requestAction = action;
    if (action === "siteStatus") {
      const { data, error } = await adminDb.from("studio_site_settings")
        .select("maintenance_enabled,maintenance_reason,opens_at,updated_at")
        .eq("setting_key", "global").maybeSingle();
      if (error) throw error;
      return reply({ maintenance_enabled: Boolean(data?.maintenance_enabled), reason: data?.maintenance_reason || "", opens_at: data?.opens_at || null, updated_at: data?.updated_at || null });
    }
    const caller = await getCaller(req);
    const legacyRole = await syncProfile(caller);
    let siteRoles: string[];
    if (isOwner(caller.discordId)) {
      siteRoles = ["owner"];
    } else {
      const { data: assignedRoles, error: assignedRolesError } = await adminDb.from("studio_user_roles")
        .select("role_key").eq("user_id", caller.user.id);
      if (assignedRolesError) throw assignedRolesError;
      siteRoles = ["visitor", ...(assignedRoles || []).map((item: any) => String(item.role_key))];
      if (legacyRole === "admin" && !siteRoles.includes("admin")) siteRoles.push("admin");
    }
    const roleOrder = ["visitor", "tester", "admin", "chief_admin", "developer", "owner"];
    const role = [...siteRoles].sort((a, b) => roleOrder.indexOf(b) - roleOrder.indexOf(a))[0] || "visitor";
    const canManageSite = siteRoles.some((item) => ["owner", "developer", "chief_admin", "admin"].includes(item));
    const canManageSettings = siteRoles.some((item) => ["owner", "developer", "chief_admin"].includes(item));
    const writeAudit = async (event: { action: string; targetDiscordId?: string; targetDisplayName?: string; guildId?: string; details?: Record<string, unknown> }) => {
      const { error } = await adminDb.from("studio_admin_audit_logs").insert({
        actor_user_id: caller.user.id,
        actor_discord_id: caller.discordId,
        actor_display_name: caller.displayName,
        action: event.action,
        target_discord_id: event.targetDiscordId || null,
        target_display_name: event.targetDisplayName || null,
        guild_id: event.guildId || null,
        details: event.details || {},
      });
      if (error) console.error("admin audit log insert failed:", error);
    };

    if (action === "myRole") return reply({ role, roles: siteRoles });

    if (action === "setSiteRoles") {
      if (!isOwner(caller.discordId)) return reply({ error: "只有固定擁有者可以調整網站身分組。" }, 403);
      const discordId = String(body.discord_id || "").trim();
      const requested = Array.isArray(body.roles) ? [...new Set(body.roles.map(String))] : [];
      const allowed = ["developer", "chief_admin", "admin", "tester"];
      if (!discordId || discordId === "1091014946554400829") return reply({ error: "擁有者身分固定，不能修改。" }, 400);
      if (requested.some((item: string) => !allowed.includes(item))) return reply({ error: "包含不支援的網站身分組。" }, 400);
      const { data: profile, error: profileError } = await adminDb.from("studio_profiles")
        .select("user_id,discord_id,display_name").eq("discord_id", discordId).maybeSingle();
      if (profileError) throw profileError;
      if (!profile) return reply({ error: "此使用者尚未登入網站，無法調整身分組。" }, 404);
      const { error: deleteError } = await adminDb.from("studio_user_roles").delete().eq("user_id", profile.user_id);
      if (deleteError) throw deleteError;
      if (requested.length) {
        const { error } = await adminDb.from("studio_user_roles").insert(requested.map((roleKey: string) => ({ user_id: profile.user_id, role_key: roleKey, assigned_by: caller.user.id })));
        if (error) throw error;
      }
      const { error: legacyError } = await adminDb.from("studio_profiles").update({ role: requested.includes("admin") ? "admin" : "user" }).eq("user_id", profile.user_id);
      if (legacyError) throw legacyError;
      await writeAudit({ action: "site.roles.updated", targetDiscordId: discordId, targetDisplayName: profile.display_name, details: { roles: requested } });
      return reply({ discord_id: discordId, roles: ["visitor", ...requested] });
    }

    if (action === "updateSiteSettings") {
      if (!canManageSettings) return reply({ error: "只有擁有者、開發者或首席管理員可以調整網站停站設定。" }, 403);
      const reason = String(body.reason || "").trim();
      const opensAtInput = String(body.opens_at || "").trim();
      const opensAt = opensAtInput ? new Date(opensAtInput) : null;
      if (reason.length > 2000) return reply({ error: "停站原因最多 2000 字。" }, 400);
      if (opensAt && !Number.isFinite(opensAt.getTime())) return reply({ error: "開放時間格式無效。" }, 400);
      const { error } = await adminDb.from("studio_site_settings").upsert({
        setting_key: "global",
        maintenance_enabled: body.maintenance_enabled === true,
        maintenance_reason: reason,
        opens_at: opensAt?.toISOString() || null,
        updated_by: caller.user.id,
        updated_at: new Date().toISOString(),
      }, { onConflict: "setting_key" });
      if (error) throw error;
      await writeAudit({ action: "site.maintenance.updated", details: { enabled: body.maintenance_enabled === true, opens_at: opensAt?.toISOString() || null } });
      return reply({ saved: true });
    }

    if (action === "quizStatus") {
      const opensAt = "2026-12-11T10:00:00.000Z";
      const onboarding = String(body.quiz_type || "") === "developer_onboarding";
      const attemptQuery = adminDb.from("quiz_attempts").select("submitted_at,category,level").eq("user_id", caller.user.id);
      if (onboarding) attemptQuery.eq("category", "軟體設計").eq("level", "SL開發入職");
      else attemptQuery.neq("level", "SL開發入職");
      const { data: latest, error } = await attemptQuery.order("submitted_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      const openTime = new Date(opensAt).getTime();
      const cooldownTime = latest ? new Date(latest.submitted_at).getTime() + 24 * 60 * 60 * 1000 : 0;
      const bypassOpen = siteRoles.some((item) => ["admin", "chief_admin", "developer", "owner"].includes(item));
      const nextAllowed = Math.max(bypassOpen ? 0 : openTime, cooldownTime);
      const now = Date.now();
      if (onboarding && latest) return reply({ role, opens_at: opensAt, can_start: false, block_reason: "already_used", next_available_at: null });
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
        "1335338341847269426": "潮夕工作室",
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
      const membership = await response.json();
      const discordId = String(caller.discordId);
      const displayName = String(membership.nick || caller.displayName || "Discord 使用者");
      const botToken = Deno.env.get("DISCORD_BOT_TOKEN") || "";
      const roleNames = new Map<string, string>();
      let roleNamesReady = false;
      if (botToken) {
        try {
          const rolesResponse = await fetch("https://discord.com/api/v10/guilds/" + guildId + "/roles", {
            headers: { Authorization: "Bot " + botToken },
          });
          if (rolesResponse.ok) {
            const roles = await rolesResponse.json();
            if (Array.isArray(roles)) {
              for (const item of roles) roleNames.set(String(item.id), String(item.name));
              roleNamesReady = true;
            }
          } else {
            console.error("Discord role lookup failed:", guildId, rolesResponse.status);
          }
        } catch (roleError) {
          console.error("Discord role lookup failed:", roleError);
        }
      }
      const discordRoleNames = roleNamesReady
        ? (Array.isArray(membership.roles) ? membership.roles : [])
          .map((id: string) => roleNames.get(String(id)))
          .filter((name: string | undefined): name is string => Boolean(name))
        : [];
      const { error: membershipError } = await adminDb.from("studio_workspace_memberships").upsert({
        guild_id: guildId,
        user_id: caller.user.id,
        discord_id: discordId,
        display_name: displayName,
        nickname: membership.nick || null,
        discord_role_ids: Array.isArray(membership.roles) ? membership.roles : [],
        discord_role_names: discordRoleNames,
        joined_at: membership.joined_at || null,
        last_verified_at: new Date().toISOString(),
      }, { onConflict: "guild_id,user_id" });
      if (membershipError) throw membershipError;
      const { data: workspaceRole, error: workspaceRoleError } = await adminDb.from("studio_workspace_roles")
        .select("role").eq("guild_id", guildId).eq("user_id", caller.user.id).maybeSingle();
      if (workspaceRoleError) throw workspaceRoleError;
      const { data: announcements, error: announcementsError } = await adminDb.from("studio_workspace_announcements")
        .select("id,title,body,created_at").eq("guild_id", guildId).eq("published", true)
        .order("created_at", { ascending: false }).limit(50);
      if (announcementsError) throw announcementsError;
      return reply({
        member: true,
        guild_name: allowedGuilds[guildId],
        discord_id: discordId,
        display_name: displayName,
        nickname: membership.nick || null,
        joined_at: membership.joined_at || null,
        discord_role_ids: Array.isArray(membership.roles) ? membership.roles : [],
        discord_role_names: discordRoleNames,
        discord_role_names_ready: roleNamesReady,
        workspace_role: workspaceRole?.role || "member",
        site_role: role,
        site_roles: siteRoles,
        can_manage: role === "owner" || role === "admin" || workspaceRole?.role === "owner" || workspaceRole?.role === "admin",
        can_assign_workspace_roles: role === "owner" || role === "admin" || workspaceRole?.role === "owner",
        announcements: announcements || [],
      });
    }

    if (action === "myAttempt") {
      const attemptId = String(body.attempt_id || "");
      if (!attemptId) return reply({ error: "缺少測驗紀錄 ID。" }, 400);
      const { data, error } = await adminDb
        .from("quiz_attempts")
        .select("id,category,level,correct_count,total_questions,score,task_consent,other_consent,terms_check,integrity_events,violation_count,submitted_at,sheet_synced")
        .eq("id", attemptId)
        .eq("user_id", caller.user.id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return reply({ error: "找不到這筆作答結果。" }, 404);
      return reply({ role, attempt: data });
    }

    if (action === "workspaceDashboard") {
      const guildId = String(body.guild_id || "");
      if (!["1335338341847269426", "1279078049035321398"].includes(guildId)) return reply({ error: "不支援的工作室。" }, 400);
      const { data: assignedRole, error: assignedRoleError } = await adminDb.from("studio_workspace_roles")
        .select("role").eq("guild_id", guildId).eq("user_id", caller.user.id).maybeSingle();
      if (assignedRoleError) throw assignedRoleError;
      const canManage = role === "owner" || role === "admin" || assignedRole?.role === "owner" || assignedRole?.role === "admin";
      if (!canManage) return reply({ error: "你沒有此工作室的管理權限。" }, 403);
      const botToken = Deno.env.get("DISCORD_BOT_TOKEN") || "";
      const roleNames = new Map<string, string>();
      let roleNamesReady = false;
      if (botToken) {
        try {
          const roleResponse = await fetch("https://discord.com/api/v10/guilds/" + guildId + "/roles", {
            headers: { Authorization: "Bot " + botToken },
          });
          if (roleResponse.ok) {
            const roles = await roleResponse.json();
            if (Array.isArray(roles)) {
              for (const item of roles) roleNames.set(String(item.id), String(item.name));
              roleNamesReady = true;
            }
          } else {
            console.error("Discord role lookup failed:", guildId, roleResponse.status);
          }
        } catch (roleError) {
          console.error("Discord role lookup failed:", roleError);
        }
      }
      const [membersResult, attemptsResult, rolesResult, announcementsResult] = await Promise.all([
        adminDb.from("studio_workspace_memberships")
          .select("discord_id,display_name,nickname,discord_role_ids,discord_role_names,joined_at,last_verified_at")
          .eq("guild_id", guildId).order("last_verified_at", { ascending: false }).limit(1000),
        guildId === "1279078049035321398"
          ? adminDb.from("quiz_attempts").select("id,discord_id,display_name,category,level,correct_count,total_questions,score,submitted_at,violation_count,sheet_synced").order("submitted_at", { ascending: false }).limit(1000)
          : Promise.resolve({ data: [], error: null }),
        adminDb.from("studio_workspace_roles").select("discord_id,role").eq("guild_id", guildId),
        adminDb.from("studio_workspace_announcements").select("id,title,body,published,created_at,updated_at").eq("guild_id", guildId).order("created_at", { ascending: false }).limit(1000),
      ]);
      if (membersResult.error) throw membersResult.error;
      if (attemptsResult.error) throw attemptsResult.error;
      if (rolesResult.error) throw rolesResult.error;
      if (announcementsResult.error) throw announcementsResult.error;
      const workspaceRoles = new Map((rolesResult.data || []).map((item: any) => [String(item.discord_id), item.role]));
      const members = (membersResult.data || []).map((member: any) => ({
        ...member,
        workspace_role: workspaceRoles.get(String(member.discord_id)) || "member",
        discord_role_names: roleNamesReady
          ? (member.discord_role_ids || []).map((id: string) => roleNames.get(String(id))).filter(Boolean)
          : (member.discord_role_names || []),
      }));
      return reply({ can_manage: true, can_assign_workspace_roles: role === "owner" || role === "admin" || assignedRole?.role === "owner", discord_role_names_ready: roleNamesReady, members, attempts: attemptsResult.data || [], workspace_roles: rolesResult.data || [], announcements: announcementsResult.data || [] });
    }

    const workspaceScopedAction = ["setWorkspaceRole", "saveWorkspaceAnnouncement", "deleteWorkspaceAnnouncement"].includes(action);
    if (!canManageSite && !workspaceScopedAction) {
      return reply({ error: "此頁面只開放給 Owner 與 Admin。" }, 403);
    }

    if (action === "dashboard") {
      const [usersResult, workspaceRolesResult, siteRolesResult] = await Promise.all([
        adminDb.from("studio_profiles")
          .select("user_id,discord_id,display_name,role,created_at,last_seen_at")
          .order("last_seen_at", { ascending: false })
          .limit(1000),
        adminDb.from("studio_workspace_roles")
          .select("guild_id,discord_id,role,created_at,studio_profiles(display_name)")
          .order("created_at", { ascending: false })
          .limit(1000),
        adminDb.from("studio_user_roles").select("user_id,role_key"),
      ]);
      if (usersResult.error) throw usersResult.error;
      if (workspaceRolesResult.error) throw workspaceRolesResult.error;
      if (siteRolesResult.error) throw siteRolesResult.error;
      const rolesByUser = new Map<string, string[]>();
      for (const item of siteRolesResult.data || []) rolesByUser.set(item.user_id, [...(rolesByUser.get(item.user_id) || []), item.role_key]);
      const users = (usersResult.data || []).map((user: any) => {
        const site_roles = isOwner(user.discord_id) ? ["owner"] : ["visitor", ...(rolesByUser.get(user.user_id) || (user.role === "admin" ? ["admin"] : []))];
        const priority = ["visitor", "tester", "admin", "chief_admin", "developer", "owner"];
        return { ...user, site_roles, role: [...site_roles].sort((a, b) => priority.indexOf(b) - priority.indexOf(a))[0] || "visitor" };
      });
      return reply({ role, users, workspace_roles: workspaceRolesResult.data || [] });
    }

    if (action === "adminLogs") {
      const { data, error } = await adminDb.from("studio_admin_audit_logs")
        .select("id,actor_discord_id,actor_display_name,action,target_discord_id,target_display_name,guild_id,details,created_at")
        .order("created_at", { ascending: false }).limit(300);
      if (error) {
        const code = String((error as { code?: string }).code || "");
        if (code === "42P01" || code === "PGRST205") {
          return reply({ logs: [], setup_required: true, setup_message: "操作日誌資料表尚未建立。請在 Supabase SQL Editor 執行 202612250004_admin_audit_logs.sql。" });
        }
        throw error;
      }
      const guildNames: Record<string, string> = {
        "1335338341847269426": "潮夕工作室",
        "1279078049035321398": "南迴鐵路模擬器",
      };
      return reply({ logs: (data || []).map((item: any) => ({ ...item, guild_name: guildNames[String(item.guild_id || "")] || null })) });
    }

    if (action === "vercelAnalytics") {
      const vercelToken = Deno.env.get("VERCEL_ACCESS_TOKEN") || "";
      if (!vercelToken) return reply({ error: "尚未設定 VERCEL_ACCESS_TOKEN。請將 Vercel API Token 加到 Supabase Edge Functions Secrets。" }, 503);
      const until = new Date();
      const since = new Date(until.getTime() - 7 * 24 * 60 * 60 * 1000);
      const query = (endpoint: string, extra: Record<string, string> = {}) => {
        const url = new URL("https://api.vercel.com/v1/query/web-analytics/visits/" + endpoint);
        url.searchParams.set("projectId", "chaoxi");
        url.searchParams.set("slug", "ffghuhih");
        url.searchParams.set("since", since.toISOString());
        url.searchParams.set("until", until.toISOString());
        for (const [key, value] of Object.entries(extra)) url.searchParams.set(key, value);
        return fetch(url, { headers: { Authorization: "Bearer " + vercelToken } });
      };
      const [countResponse, pagesResponse] = await Promise.all([
        query("count"),
        query("aggregate", { by: "requestPath", limit: "8" }),
      ]);
      if (!countResponse.ok || !pagesResponse.ok) {
        const failed = !countResponse.ok ? countResponse : pagesResponse;
        const status = failed.status;
        console.error("Vercel Web Analytics query failed:", status, await failed.text());
        if (status === 401 || status === 403) return reply({ error: "Vercel Analytics API 拒絕存取。請確認 Token 可讀取 chaoxi 專案，且 Web Analytics 已啟用。" }, 502);
        if (status === 404) return reply({ error: "找不到 Vercel chaoxi 專案或 Analytics 尚未啟用；請確認專案與團隊 slug。" }, 502);
        return reply({ error: "Vercel Analytics 暫時無法提供資料（HTTP " + status + "）。" }, 502);
      }
      const [countResult, pagesResult] = await Promise.all([countResponse.json(), pagesResponse.json()]);
      const totals = countResult?.data || {};
      const pages = Array.isArray(pagesResult?.data) ? pagesResult.data : [];
      return reply({
        since: since.toISOString(),
        until: until.toISOString(),
        visitors: Number(totals.visitors || 0),
        pageviews: Number(totals.pageviews || 0),
        top_pages: pages.map((item: any) => ({ path: String(item.requestPath || item.route || "(首頁)"), visitors: Number(item.visitors || 0), pageviews: Number(item.pageviews || 0) })),
      });
    }

    if (action === "attemptDetails") {
      const attemptId = String(body.attempt_id || "");
      if (!attemptId) return reply({ error: "缺少測驗紀錄 ID。" }, 400);
      if (role !== "owner" && role !== "admin") {
        const { data: workspaceRole, error: workspaceRoleError } = await adminDb.from("studio_workspace_roles")
          .select("role").eq("guild_id", "1279078049035321398").eq("user_id", caller.user.id).maybeSingle();
        if (workspaceRoleError) throw workspaceRoleError;
        if (workspaceRole?.role !== "owner" && workspaceRole?.role !== "admin") return reply({ error: "你沒有南迴工作室測驗管理權限。" }, 403);
      }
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
        .from("studio_profiles").select("user_id,discord_id,display_name").eq("discord_id", discordId).maybeSingle();
      if (profileError) throw profileError;
      if (!profile) return reply({ error: "此使用者尚未登入網站，無法授權。" }, 404);
      const { error } = await adminDb.from("studio_profiles")
        .update({ role: enabled ? "admin" : "user" })
        .eq("user_id", profile.user_id);
      if (error) throw error;
      await writeAudit({ action: enabled ? "admin.granted" : "admin.revoked", targetDiscordId: discordId, targetDisplayName: profile.display_name, details: { role: enabled ? "admin" : "user" } });
      return reply({ role, discord_id: discordId, updated_role: enabled ? "admin" : "user" });
    }

    if (action === "setWorkspaceOwner") {
      if (role !== "owner") return reply({ error: "只有網站 Owner 可以分派工作室負責人。" }, 403);
      const guildId = String(body.guild_id || "");
      const discordId = String(body.discord_id || "").trim();
      const enabled = body.enabled === true;
      if (!["1335338341847269426", "1279078049035321398"].includes(guildId)) return reply({ error: "不支援的工作室。" }, 400);
      if (!discordId) return reply({ error: "請選擇有效的帳號。" }, 400);
      const { data: profile, error: profileError } = await adminDb.from("studio_profiles")
        .select("user_id,discord_id,display_name").eq("discord_id", discordId).maybeSingle();
      if (profileError) throw profileError;
      if (!profile) return reply({ error: "此使用者尚未登入網站，無法授權。" }, 404);
      if (!enabled) {
        const { error } = await adminDb.from("studio_workspace_roles").delete().eq("guild_id", guildId).eq("user_id", profile.user_id).eq("role", "owner");
        if (error) throw error;
      } else {
        const { error: demoteError } = await adminDb.from("studio_workspace_roles")
          .update({ role: "admin" }).eq("guild_id", guildId).eq("role", "owner");
        if (demoteError) throw demoteError;
        const { error } = await adminDb.from("studio_workspace_roles").upsert({
          guild_id: guildId, user_id: profile.user_id, discord_id: discordId, role: "owner", granted_by: caller.user.id,
        }, { onConflict: "guild_id,user_id" });
        if (error) throw error;
      }
      await writeAudit({ action: enabled ? "workspace.owner.assigned" : "workspace.owner.removed", targetDiscordId: discordId, targetDisplayName: profile.display_name, guildId });
      return reply({ guild_id: guildId, discord_id: discordId, workspace_role: enabled ? "owner" : "none" });
    }

    if (action === "setWorkspaceRole" || action === "saveWorkspaceAnnouncement" || action === "deleteWorkspaceAnnouncement") {
      const guildId = String(body.guild_id || "");
      if (!["1335338341847269426", "1279078049035321398"].includes(guildId)) return reply({ error: "不支援的工作室。" }, 400);
      const { data: assignedRole, error: assignedRoleError } = await adminDb.from("studio_workspace_roles")
        .select("role").eq("guild_id", guildId).eq("user_id", caller.user.id).maybeSingle();
      if (assignedRoleError) throw assignedRoleError;
      const canManageWorkspace = role === "owner" || role === "admin" || assignedRole?.role === "owner" || assignedRole?.role === "admin";
      if (!canManageWorkspace) return reply({ error: "你沒有此工作室的管理權限。" }, 403);
      if (action === "setWorkspaceRole") {
        const discordId = String(body.discord_id || "").trim();
        const workspaceRole = String(body.workspace_role || "none");
        if (!discordId || !["admin", "none"].includes(workspaceRole)) return reply({ error: "工作室專屬頁只能分派或移除工作室管理員；負責人請由網站 Owner 設定。" }, 400);
        if (role !== "owner" && role !== "admin" && assignedRole?.role !== "owner") return reply({ error: "只有工作室負責人可以分派工作室管理員。" }, 403);
        const { data: profile, error: profileError } = await adminDb.from("studio_profiles").select("user_id,discord_id").eq("discord_id", discordId).maybeSingle();
        if (profileError) throw profileError;
        if (!profile) return reply({ error: "此使用者尚未登入網站，無法授權。" }, 404);
        if (workspaceRole === "none") {
          const { error } = await adminDb.from("studio_workspace_roles").delete().eq("guild_id", guildId).eq("user_id", profile.user_id).eq("role", "admin");
          if (error) throw error;
        } else {
          const { error } = await adminDb.from("studio_workspace_roles").upsert({ guild_id: guildId, user_id: profile.user_id, discord_id: discordId, role: "admin", granted_by: caller.user.id }, { onConflict: "guild_id,user_id" });
          if (error) throw error;
        }
        return reply({ guild_id: guildId, discord_id: discordId, workspace_role: workspaceRole });
      }
      const announcementId = String(body.id || "").trim();
      if (action === "deleteWorkspaceAnnouncement") {
        if (!announcementId) return reply({ error: "缺少公告 ID。" }, 400);
        const { error } = await adminDb.from("studio_workspace_announcements").delete().eq("id", announcementId).eq("guild_id", guildId);
        if (error) throw error;
        return reply({ deleted: true });
      }
      const title = String(body.title || "").trim();
      const announcementBody = String(body.body || "").trim();
      if (!title || title.length > 160 || !announcementBody || announcementBody.length > 6000) return reply({ error: "公告標題需為 1 至 160 字，內容需為 1 至 6000 字。" }, 400);
      const row = { guild_id: guildId, title, body: announcementBody, published: body.published !== false, updated_at: new Date().toISOString() };
      const result = announcementId
        ? await adminDb.from("studio_workspace_announcements").update(row).eq("id", announcementId).eq("guild_id", guildId).select("id").maybeSingle()
        : await adminDb.from("studio_workspace_announcements").insert({ ...row, created_by: caller.user.id }).select("id").single();
      if (result.error) throw result.error;
      return reply({ id: result.data?.id || announcementId, saved: true });
    }

    return reply({ error: "未知管理操作。" }, 400);
  } catch (err) {
    console.error("admin-api action failed:", requestAction, err);
    const failure = err && typeof err === "object" ? err as { code?: unknown; message?: unknown } : null;
    const code = String(failure?.code || "");
    if (code === "42P01" || code === "PGRST205") {
      return reply({ error: "資料庫缺少工作室資料表。請先在 Supabase SQL Editor 執行 202612250001_workspace_memberships.sql，再重新部署 admin-api。" }, 500);
    }
    if (code === "42703" || code === "PGRST204") {
      return reply({ error: "工作室資料表欄位尚未更新。請依序套用 workspace_memberships 與 workspace_role_names migrations，再重新部署 admin-api。" }, 500);
    }
    const message = failure?.message;
    return reply({ error: typeof message === "string" && message.trim() ? message : `管理操作失敗（${requestAction}）。請查看 Supabase 的 admin-api 函式記錄。` }, 500);
  }
});
