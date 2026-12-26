-- 3일 무료 체험. 이벤트 코드와 같은 표를 쓰므로 계정과 워크스페이스마다 한 번이다.
-- Supabase SQL 편집기에서 한 번 실행(다시 실행해도 안전). 끝내려면 closes_on 을 지난 날짜로 바꾼다.
insert into public.promo_coupons (code, days, note, closes_on)
values ('TRIAL3', 3, 'pro-trial', '2099-12-31')
on conflict (code) do nothing;
