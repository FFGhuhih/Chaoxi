import { adminDb, corsHeaders, getCaller, json, syncProfile } from "../_shared/core.ts";
import { appendResults, getAnswerKey } from "../_shared/sheets.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  const reply = (data: unknown, status = 200) => json(data, status, req);
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  let attemptId: string | null = null;
  try {
    const caller = await getCaller(req);
    const role = await syncProfile(caller);
    const body = await req.json();
    const category = String(body.category || "");
    const level = String(body.level || body.rank || "");
    const answers = body.answers;
    const opensAt = new Date("2026-12-11T10:00:00.000Z");
    const isAdmin = role === "admin" || role === "owner";
    if (!isAdmin && Date.now() < opensAt.getTime()) {
      return reply({ error: "測驗將於 2026/12/11 18:00（UTC+8）開放；Admin 與 Owner 可提前開始。", opens_at: opensAt.toISOString() }, 403);
    }
    const { data: latestAttempt, error: latestError } = await adminDb.from("quiz_attempts")
      .select("submitted_at").eq("user_id", caller.user.id)
      .order("submitted_at", { ascending: false }).limit(1).maybeSingle();
    if (latestError) throw latestError;
    if (latestAttempt) {
      const nextAttemptAt = new Date(new Date(latestAttempt.submitted_at).getTime() + 24 * 60 * 60 * 1000);
      if (Date.now() < nextAttemptAt.getTime()) {
        return reply({ error: `完成測驗後 24 小時內不能重考，請於 ${nextAttemptAt.toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })} 後再試。`, next_available_at: nextAttemptAt.toISOString() }, 429);
      }
    }
    if (!category || !level || !Array.isArray(answers) || answers.length !== 20) {
      return reply({ error: "提交資料不完整，測驗必須包含 20 題。" }, 400);
    }
    const key = await getAnswerKey(category, level);
    if (key.size !== 20) return reply({ error: "答案鍵必須恰好有 20 題。" }, 409);
    const seen = new Set<string>();
    const graded: any[] = [];
    let correctCount = 0;
    for (const item of answers) {
      const questionId = String(item.question_id || "");
      const submittedQuestion = String(item.question_text || "");
      const selected = String(item.selected_answer || "");
      if (!questionId || !selected || seen.has(questionId)) {
        return reply({ error: "作答資料有缺漏或重複題目。" }, 400);
      }
      seen.add(questionId);
      const answerKey = key.get(questionId);
      if (!answerKey) {
        return reply({
          error: `答案鍵找不到此題：分類「${category}」、等級「${level}」、題目 ID「${questionId}」、網站題目「${submittedQuestion}」。請確認試算表的題目 ID 與分類/等級。`,
        }, 400);
      }
      if (answerKey.question !== submittedQuestion) {
        return reply({
          error: `答案鍵題目文字不一致：分類「${category}」、等級「${level}」、題目 ID「${questionId}」；試算表題目「${answerKey.question}」；網站送出題目「${submittedQuestion}」。`,
        }, 400);
      }
      if (!answerKey.options.includes(selected)) {
        return reply({ error: "作答選項與題目不相符，請重新作答。" }, 400);
      }
      const isCorrect = selected === answerKey.correct;
      const points = isCorrect ? 5 : 0;
      if (isCorrect) correctCount++;
      graded.push({
        question_id: questionId,
        question_text: answerKey.question,
        selected_answer: selected,
        correct_answer: answerKey.correct,
        is_correct: isCorrect,
        points_earned: points,
        points_possible: 5,
      });
    }
    if (seen.size !== key.size || [...key.keys()].some((id) => !seen.has(id))) {
      return reply({ error: "提交題目不完整，請確認 20 題都已作答。" }, 400);
    }
    const score = correctCount * 5;
    const submittedAt = new Date().toISOString();
    const { data: attempt, error: attemptError } = await adminDb
      .from("quiz_attempts")
      .insert({
        user_id: caller.user.id,
        discord_id: caller.discordId,
        display_name: caller.displayName,
        category,
        level,
        correct_count: correctCount,
        total_questions: 20,
        score,
        task_consent: body.task_consent || null,
        other_consent: body.other_consent || null,
        terms_check: body.terms_check || null,
        violation_count: Array.isArray(body.integrity_events) ? Math.min(body.integrity_events.length, 200) : 0,
        integrity_events: (Array.isArray(body.integrity_events) ? body.integrity_events : []).slice(0, 200).map((event: any) => ({
          trigger: String(event?.trigger || "").slice(0, 80),
          triggered_at: String(event?.triggered_at || ""),
          stage: ["question", "agreement"].includes(String(event?.stage)) ? String(event.stage) : "unknown",
          question_number: Number.isInteger(event?.question_number) ? event.question_number : null,
        })),
        submitted_at: submittedAt,
      })
      .select("id")
      .single();
    if (attemptError || !attempt) throw attemptError || new Error("無法儲存測驗結果。");
    attemptId = attempt.id;
    const answerRows = graded.map((row) => ({ ...row, attempt_id: attempt.id }));
    const { error: answerError } = await adminDb.from("quiz_answers").insert(answerRows);
    if (answerError) throw answerError;

    let sheetSynced = true;
    let sheetSyncError: string | null = null;
    try {
      const resultRow = [
        attempt.id, submittedAt, caller.discordId, caller.displayName,
        category, level, correctCount, 20, score,
      ];
      const sheetAnswers = graded.map((row) => [
        attempt.id, submittedAt, caller.discordId, caller.displayName,
        category, level, row.question_id, row.question_text, row.selected_answer,
        row.correct_answer, row.is_correct ? "是" : "否", row.points_earned, 5,
      ]);
      await appendResults(resultRow, sheetAnswers);
    } catch (err) {
      sheetSynced = false;
      sheetSyncError = String(err).slice(0, 500);
    }
    await adminDb.from("quiz_attempts").update({
      sheet_synced: sheetSynced,
      sheet_sync_error: sheetSyncError,
    }).eq("id", attempt.id);
    return reply({
      attempt_id: attempt.id,
      score,
      correct_count: correctCount,
      total_questions: 20,
      points_per_question: 5,
      sheet_synced: sheetSynced,
    });
  } catch (err) {
    console.error("submit-quiz:", err);
    if (attemptId) {
      await adminDb.from("quiz_attempts").delete().eq("id", attemptId);
    }
    return reply({
      error: err instanceof Error ? err.message : "提交失敗，請稍後再試。",
      attempt_id: attemptId,
    }, 500);
  }
});