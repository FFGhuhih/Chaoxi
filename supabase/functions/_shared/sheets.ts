const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

function base64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function pemBytes(pem: string) {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const binary = atob(body);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function accessToken() {
  const raw = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
  if (!raw) throw new Error("缺少 GOOGLE_SERVICE_ACCOUNT_JSON 伺服器密鑰。");
  const service = JSON.parse(raw);
  const issued = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = base64Url(new TextEncoder().encode(JSON.stringify({
    iss: service.client_email,
    scope: SHEETS_SCOPE,
    aud: "https://oauth2.googleapis.com/token",
    iat: issued,
    exp: issued + 3600,
  })));
  const unsigned = header + "." + claim;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemBytes(service.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  const assertion = unsigned + "." + base64Url(new Uint8Array(signature));
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error("Google Sheets 授權失敗：" + (result.error_description || result.error || response.status));
  return result.access_token as string;
}

function spreadsheetId() {
  const id = Deno.env.get("GOOGLE_SPREADSHEET_ID");
  if (!id) throw new Error("缺少 GOOGLE_SPREADSHEET_ID 伺服器設定。");
  return id;
}

async function sheetsRequest(path: string, init: RequestInit = {}) {
  const token = await accessToken();
  const response = await fetch("https://sheets.googleapis.com/v4/spreadsheets/" + spreadsheetId() + path, {
    ...init,
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Google Sheets API 錯誤：" + (payload.error?.message || response.status));
  return payload;
}

export async function getAnswerKey(category: string, level: string) {
  const meta = await sheetsRequest("?fields=sheets.properties(sheetId,title)");
  const sheets = (meta.sheets || []).map((s: any) => s.properties.title);
  for (const title of sheets) {
    const escaped = title.replace(/'/g, "''");
    const query = "?ranges=" + encodeURIComponent("'" + escaped + "'!A1:Z1500") + "&valueRenderOption=FORMATTED_VALUE";
    const data = await sheetsRequest("/values:batchGet" + query);
    const rows: any[][] = data.valueRanges?.[0]?.values || [];
    const headerIndex = rows.findIndex((row) =>
      row.some((v) => String(v).includes("題目ID")) &&
      row.some((v) => String(v).includes("正確答案"))
    );
    if (headerIndex < 0) continue;
    const headers = rows[headerIndex].map((v) => String(v || ""));
    const col = (needle: string) => headers.findIndex((v) => v.includes(needle));
    const idCol = col("題目ID"), categoryCol = col("專業"), levelCol = col("等級");
    const questionCol = headers.findIndex((v) => v.includes("題目") && !v.replace(/\\s/g, "").includes("題目ID"));
    const answerCol = col("正確答案"), pointsCol = col("每題分數");
    const optionCols = ["選項A", "選項B", "選項C", "選項D"].map(col);
    if ([idCol, categoryCol, levelCol, questionCol, answerCol].some((i) => i < 0)) continue;
    const keys = new Map<string, any>();
    for (const [rowOffset, row] of rows.slice(headerIndex + 1).entries()) {
      const id = String(row[idCol] || "").trim();
      const rowCategory = String(row[categoryCol] || "").trim();
      const rowLevel = String(row[levelCol] || "").trim();
      if (!id || rowCategory !== category || rowLevel !== level) continue;
      const correct = String(row[answerCol] || "").trim();
      const points = Number(row[pointsCol] || 5);
      const options = optionCols.map((index) => index < 0 ? "" : String(row[index] || "").trim());
      const sheetRow = headerIndex + rowOffset + 2;
      if (!correct) {
        throw new Error(`答案鍵缺少正確答案：分頁「${title}」第 ${sheetRow} 列，專業「${rowCategory}」、等級「${rowLevel}」、題目 ID「${id}」。`);
      }
      if (!options.includes(correct)) {
        throw new Error(`答案鍵正解不在選項中：分頁「${title}」第 ${sheetRow} 列，專業「${rowCategory}」、等級「${rowLevel}」、題目 ID「${id}」。`);
      }
      keys.set(id, {
        questionId: id,
        category: rowCategory,
        level: rowLevel,
        question: String(row[questionCol] || ""),
        correct,
        points: Number.isFinite(points) ? points : 5,
        options,
      });
    }
    if (keys.size) return keys;
  }
  throw new Error("找不到包含題目 ID 與正確答案欄位的答案鍵分頁。");
}

export async function ensureResultSheets() {
  const meta = await sheetsRequest("?fields=sheets.properties(sheetId,title)");
  const titles = new Set((meta.sheets || []).map((s: any) => s.properties.title));
  const needed = [
    { title: "測驗結果", headers: ["測驗 ID", "提交時間 UTC", "Discord ID", "帳號名稱", "專業", "等級", "答對題數", "總題數", "總分"] },
    { title: "作答明細", headers: ["測驗 ID", "提交時間 UTC", "Discord ID", "帳號名稱", "專業", "等級", "題目 ID", "題目", "作答者答案", "正確答案", "是否答對", "得分", "單題滿分"] },
  ];
  const add = needed.filter((s) => !titles.has(s.title));
  if (add.length) {
    await sheetsRequest(":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: add.map((s) => ({ addSheet: { properties: { title: s.title } } })) }),
    });
  }
  for (const sheet of needed) {
    if (!titles.has(sheet.title)) {
      await sheetsRequest("/values/" + encodeURIComponent("'" + sheet.title + "'!A1") + "?valueInputOption=RAW", {
        method: "PUT",
        body: JSON.stringify({ values: [sheet.headers] }),
      });
    }
  }
}

export async function appendResults(resultRow: unknown[], answerRows: unknown[][]) {
  await ensureResultSheets();
  await sheetsRequest("/values/" + encodeURIComponent("'測驗結果'!A1") + ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS", {
    method: "POST",
    body: JSON.stringify({ values: [resultRow] }),
  });
  await sheetsRequest("/values/" + encodeURIComponent("'作答明細'!A1") + ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS", {
    method: "POST",
    body: JSON.stringify({ values: answerRows }),
  });
}
