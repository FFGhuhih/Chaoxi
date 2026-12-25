# 潮汐工作室 · Chaoxi Studio

靜態網站介面原型，可部署至 GitHub Pages。

## 測試模式海景背景
- `realistic-ocean/` 保存 VGPU registry 的 `example:realistic-ocean` 範例來源；已核對 registry manifest 的 SHA-256，範例含 MIT 授權檔。
- `src/test-mode-ocean.ts` 只在 `common.js` 偵測到測試模式後動態載入，正式模式不建立 WebGPU 裝置，也不載入海景 bundle。
- `npm run build` 會用 Vite 和 `@vgpu/wgsl` 編譯 WGSL，更新根目錄的 `test-mode-ocean.bundle.js`，並把網站靜態頁面與 bundle 複製到 `dist/` 供 Vercel 部署。
- 背景在離開頁面或 WebGPU 裝置遺失時停止動畫並釋放海景資源、畫布表面和 GPU 裝置。瀏覽器不支援 WebGPU 或初始化失敗時，網站其他功能照常使用。

## 頁面
- `index.html`：潮汐工作室首頁
- `quizzes/index.html`：測驗目錄
- `quizzes/developer-baseline/index.html`：開發人員基準測驗；依專業和階級分流，含 Blender 原題、補充等級題組與規則協議
- `quizzes/developer-baseline/result.html`：獨立的測驗結果頁
- `quizzes/developer-baseline/quiz-data.js`、`skill-banks.js`、`quiz.js`：測驗題目與互動流程

首頁以提供的半圓太陽與海面圖標作為單一主視覺，包含動態效果、Cookie 偏好記錄，以及 Discord / Roblox 登入介面示意。

測驗移除了基本資料欄位，必須先登入才能進入選擇專業頁；目前 Discord / Roblox 按鈕只建立本機預覽登入狀態，正式登入需要 OAuth 後端或身分驗證服務。PDF 原有 Blender B/A 題目照保留，每個專業的 B／A／Q／Z 等級均有各自 20 題；PDF 未提供答案鍵，因此不自動評分。測驗記錄目前僅為本機預覽，保存在玩家瀏覽器，不會送出。GitHub Pages 上的前端程式可被訪客查看。


