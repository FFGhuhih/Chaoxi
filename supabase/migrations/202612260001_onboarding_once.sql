-- 每個帳號的 SL 開發入職測驗僅允許建立一筆正式作答紀錄。
create unique index if not exists quiz_attempts_onboarding_once_idx
  on public.quiz_attempts (user_id)
  where category = '軟體設計' and level = 'SL開發入職';
