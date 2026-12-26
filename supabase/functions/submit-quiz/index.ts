import { adminDb, corsHeaders, getCaller, json, syncProfile } from "../_shared/core.ts";
import { appendResults, getAnswerKey } from "../_shared/sheets.ts";

const ONBOARDING_KEY = new Map<string, { correct: string; options: string[] }>([
  ["需求尚未釐清且各人理解不同，開始實作前最適合先做什麼？", { correct: "先和需求方確認目標、範圍與驗收條件", options: ["先和需求方確認目標、範圍與驗收條件", "各自照想法完成再整合", "先建立資料表避免延誤", "先寫完所有畫面再詢問"] }],
  ["一個功能會被多個系統重複使用，設計時最應優先考慮？", { correct: "清楚的介面、責任邊界與相依性", options: ["清楚的介面、責任邊界與相依性", "把所有功能放進同一個大型模組", "讓每個呼叫端依賴內部實作細節", "複製多份程式碼以避免共用"] }],
  ["新增功能後舊功能可能受影響，較可靠的作法是？", { correct: "補上涵蓋主要既有行為的回歸檢查", options: ["補上涵蓋主要既有行為的回歸檢查", "只確認新增按鈕能點", "直接發布並等待回報", "刪除舊功能的測試"] }],
  ["資料庫寫入可能因網路重試而重複發生，如何降低重複副作用？", { correct: "使用唯一請求識別或冪等處理", options: ["使用唯一請求識別或冪等處理", "增加前端等待時間", "把錯誤訊息隱藏", "只在頁面上停用按鈕"] }],
  ["使用者輸入會進入資料庫查詢，首要防護方式是？", { correct: "使用參數化查詢並驗證輸入", options: ["使用參數化查詢並驗證輸入", "把輸入內容直接拼進查詢字串", "只在前端限制字數", "依賴使用者不輸入特殊字元"] }],
  ["敏感管理操作應如何授權？", { correct: "伺服器端逐次驗證使用者與操作權限", options: ["伺服器端逐次驗證使用者與操作權限", "只把管理按鈕藏起來", "以網址是否難猜作為授權", "把權限存在可由瀏覽器修改的欄位"] }],
  ["一項工作需要第三方服務，但服務偶爾逾時，較好的系統設計是？", { correct: "設定逾時、錯誤處理與可控重試", options: ["設定逾時、錯誤處理與可控重試", "無限等待直到成功", "每秒無限制重送", "讓整個服務程序停止"] }],
  ["多人共同維護程式碼時，如何降低整合成本？", { correct: "遵守命名、格式、模組邊界與審查流程", options: ["遵守命名、格式、模組邊界與審查流程", "每人自行使用不同規範", "把所有程式放在單一檔案", "避免記錄任何設計決策"] }],
  ["大量資料讓頁面載入變慢，第一步應該？", { correct: "量測瓶頸，再依結果選擇分頁、索引或快取", options: ["量測瓶頸，再依結果選擇分頁、索引或快取", "先加更多動畫", "猜測後重寫所有程式", "把資料全部載入瀏覽器再隱藏"] }],
  ["快取內容可能過期，設計時需要？", { correct: "定義有效期限、更新與失效策略", options: ["定義有效期限、更新與失效策略", "永遠不更新快取", "只依賴重新整理頁面", "讓每位使用者手動清除資料"] }],
  ["系統需要記錄管理員操作，日誌應包含？", { correct: "時間、操作者、動作、目標與必要結果", options: ["時間、操作者、動作、目標與必要結果", "密碼與完整存取權杖", "只有「成功」兩字", "不記錄任何識別資訊或時間"] }],
  ["錯誤發生時，對使用者與維護者較好的處理方式是？", { correct: "提供可理解訊息並在伺服器記錄必要診斷資訊", options: ["提供可理解訊息並在伺服器記錄必要診斷資訊", "顯示完整堆疊與伺服器密鑰", "忽略錯誤並假裝成功", "只顯示空白畫面"] }],
  ["修正線上問題前，最適當的流程是？", { correct: "重現問題、確認影響、修正並驗證相關流程", options: ["重現問題、確認影響、修正並驗證相關流程", "只改看起來可疑的程式碼", "直接覆蓋正式資料", "停用所有錯誤檢查"] }],
  ["部署資料庫結構變更，如何減少風險？", { correct: "使用可審查、可重複執行的遷移並規劃相容性", options: ["使用可審查、可重複執行的遷移並規劃相容性", "直接在正式資料庫隨意改欄位", "先刪除舊資料再觀察", "只修改本機畫面"] }],
  ["兩個請求同時修改同一筆資料，可能造成覆寫，應考慮？", { correct: "交易、版本檢查或適當的併發控制", options: ["交易、版本檢查或適當的併發控制", "增加按鈕圓角", "忽略更新先後順序", "把錯誤改成成功回應"] }],
  ["使用者提出的修正可能影響其他功能，應如何處理？", { correct: "確認使用情境與相依功能，再更新並做回歸檢查", options: ["確認使用情境與相依功能，再更新並做回歸檢查", "只修眼前畫面，不檢查其他地方", "直接刪除相關功能", "將問題交給使用者自行處理"] }],
  ["程式碼即將棄用但仍有使用者依賴，較穩妥的方式是？", { correct: "先公告替代方式與期限，再分階段遷移", options: ["先公告替代方式與期限，再分階段遷移", "立即移除而不通知", "保留兩套但不說明差異", "讓使用者自行猜測"] }],
  ["設定值含有私密金鑰，適當保存方式是？", { correct: "放在伺服器端密鑰管理，不提交到公開程式碼", options: ["放在伺服器端密鑰管理，不提交到公開程式碼", "寫在前端 JavaScript 常數", "放入公開版本控制檔案", "顯示在錯誤訊息中方便除錯"] }],
  ["程式功能完成但其他人難以理解如何操作，交付時應補充？", { correct: "清楚的使用說明、限制與必要維護資訊", options: ["清楚的使用說明、限制與必要維護資訊", "只有截圖，不寫任何文字", "刪除設定名稱", "把責任推給下一位維護者"] }],
  ["發現自己不確定某項設計會否破壞既有資料，應該？", { correct: "先查明資料流與風險，提出可驗證方案再執行", options: ["先查明資料流與風險，提出可驗證方案再執行", "直接在正式環境試試看", "忽略疑慮繼續部署", "刪除資料後再重新建立"] }],
]);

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
    const onboarding = String(body.quiz_type || "") === "developer_onboarding";
    const answers = body.answers;
    const opensAt = new Date("2026-12-11T10:00:00.000Z");
    const isAdmin = role === "admin" || role === "owner";
    if (!isAdmin && Date.now() < opensAt.getTime()) {
      return reply({ error: "測驗將於 2026/12/11 18:00（UTC+8）開放；Admin 與 Owner 可提前開始。", opens_at: opensAt.toISOString() }, 403);
    }
    const attemptQuery = adminDb.from("quiz_attempts").select("submitted_at,category,level").eq("user_id", caller.user.id);
    if (onboarding) attemptQuery.eq("category", "軟體設計").eq("level", "SL開發入職");
    else attemptQuery.neq("level", "SL開發入職");
    const { data: latestAttempt, error: latestError } = await attemptQuery.order("submitted_at", { ascending: false }).limit(1).maybeSingle();
    if (latestError) throw latestError;
    if (onboarding && latestAttempt) return reply({ error: "此開發入職測驗每個帳號只能作答一次。" }, 409);
    if (latestAttempt) {
      const nextAttemptAt = new Date(new Date(latestAttempt.submitted_at).getTime() + 24 * 60 * 60 * 1000);
      if (Date.now() < nextAttemptAt.getTime()) {
        return reply({ error: `完成測驗後 24 小時內不能重考，請於 ${nextAttemptAt.toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })} 後再試。`, next_available_at: nextAttemptAt.toISOString() }, 429);
      }
    }
    if (!category || !level || !Array.isArray(answers) || answers.length !== 20) {
      return reply({ error: "提交資料不完整，測驗必須包含 20 題。" }, 400);
    }
    if (onboarding && (category !== "軟體設計" || level !== "SL開發入職")) return reply({ error: "入職測驗資料不符，請重新載入測驗頁。" }, 400);
    const localDesignKey = category === "軟體設計";
    const key = localDesignKey ? null : await getAnswerKey(category, level);
    if (!localDesignKey && key?.size !== 20) return reply({ error: "答案鍵必須恰好有 20 題。" }, 409);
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
      const onboardingKey = localDesignKey ? ONBOARDING_KEY.get(submittedQuestion) : null;
      const answerKey = onboardingKey ? { question: submittedQuestion, correct: onboardingKey.correct, options: onboardingKey.options } : key?.get(questionId);
      if (!answerKey || (localDesignKey && !onboardingKey)) {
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
    if (localDesignKey && (new Set(answers.map((item: any) => String(item.question_text || ""))).size !== ONBOARDING_KEY.size || answers.some((item: any) => !ONBOARDING_KEY.has(String(item.question_text || ""))))) {
      return reply({ error: "軟體設計題目不完整或包含未知題目。" }, 400);
    }
    if (!localDesignKey && key && (seen.size !== key.size || [...key.keys()].some((id) => !seen.has(id)))) {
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
      passed: onboarding ? correctCount > 15 : null,
      sheet_synced: sheetSynced,
    });
  } catch (err) {
    console.error("submit-quiz:", err);
    if (attemptId) {
      await adminDb.from("quiz_attempts").delete().eq("id", attemptId);
    }
    if (String((err as any)?.code || "") === "23505") return reply({ error: "此開發入職測驗每個帳號只能作答一次。" }, 409);
    return reply({
      error: err instanceof Error ? err.message : "提交失敗，請稍後再試。",
      attempt_id: attemptId,
    }, 500);
  }
});
