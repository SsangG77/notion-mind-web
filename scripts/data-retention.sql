-- 회원 탈퇴와 보유 기간 지난 자료 삭제. Supabase SQL 편집기에서 한 번 실행(다시 실행해도 안전).
-- ⚠️ 앱보다 먼저 실행한다. delete_account 가 없으면 탈퇴 버튼이 구독만 해지하고 실패한다.
-- 처리방침 제3조의 보유 기간을 지키는 자리다. 기간을 바꾸면 처리방침(ko, eu)도 같이 고친다.

-- 아무도 쓰지 않게 된 날. 아래 purge_expired_data 만 읽고 쓴다
alter table public.workspace_settings add column if not exists unused_since date;

-- 탈퇴: 이 계정의 자료를 한 번에 지운다. 중간에 실패하면 전부 되돌아간다.
-- 구독은 부르기 전에 앱이 Paddle 에서 먼저 해지한다(src/lib/accountDeletion.ts).
create or replace function public.delete_account(p_user_id text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  ws text[];
begin
  -- 서버가 노션에서 받은 워크스페이스만 쓴다. subscriptions.workspace_id 는 결제창이 보낸 값이라 남의 것일 수 있다
  select coalesce(array_agg(w), '{}') into ws from (
    select workspace_id::text as w from public.notion_connections where user_id::text = p_user_id
    union
    select workspace_id::text from public.promo_redemptions where user_id::text = p_user_id
  ) mine;

  delete from public.notion_connections where user_id::text = p_user_id;
  delete from public.subscriptions where user_id::text = p_user_id;
  delete from public.cancellation_feedback where user_id::text = p_user_id;
  delete from public.promo_redemptions where user_id::text = p_user_id;

  -- 같은 워크스페이스를 연결한 다른 계정이 있으면 그 사람의 자료이기도 하므로 남긴다
  select coalesce(array_agg(w), '{}') into ws from unnest(ws) as w
  where not exists (select 1 from public.notion_connections c where c.workspace_id::text = w);

  delete from public.workspace_settings where workspace_id::text = any(ws);
  delete from public.workspace_visits where workspace_id::text = any(ws);
  delete from public.workspaces where workspace_id::text = any(ws);

  delete from public.app_users where id::text = p_user_id;
end;
$$;

-- 매일: 구독이 끝나거나 연결이 끊긴 지 30일 안에 구독 상태와 이용자 설정을 지운다.
-- 하루에 한 번 돌아 최대 하루 늦게 알아채므로 29일로 센다.
create or replace function public.purge_expired_data()
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- 해지된 구독은 되살릴 수 없어(Paddle) 마지막 웹훅 시각이 곧 끝난 시각이다
  delete from public.subscriptions
  where status = 'canceled' and updated_at::timestamptz < now() - interval '29 days';

  -- 설정은 Pro 인 계정이 그 워크스페이스를 연결해 둔 동안만 쓰인다. 연결 해제, 워크스페이스 변경,
  -- 구독 종료, 체험 종료를 따로 기록하지 않고 "지금 쓰는 사람이 있는지" 하나로 판정한다.
  -- 상태 목록은 src/lib/billing.ts 의 PRO_STATUSES 와 같아야 한다(check-tenancy 가 대조)
  with state as (
    select s.workspace_id, exists (
      select 1 from public.notion_connections c
      where c.workspace_id::text = s.workspace_id::text
        and (
          exists (select 1 from public.subscriptions b
                  where b.user_id::text = c.user_id::text and b.status in ('active', 'trialing', 'past_due'))
          or exists (select 1 from public.promo_redemptions p
                     where p.user_id::text = c.user_id::text and p.expires_at > now())
        )
    ) as in_use
    from public.workspace_settings s
  )
  update public.workspace_settings s
  set unused_since = case when state.in_use then null else coalesce(s.unused_since, current_date) end
  from state
  where state.workspace_id = s.workspace_id;

  delete from public.workspace_settings where unused_since <= current_date - 29;
end;
$$;

-- public 스키마의 함수는 기본으로 누구나 API 로 부를 수 있다. 서버 키로만 부르게 막는다
revoke execute on function public.delete_account(text) from public, anon, authenticated;
revoke execute on function public.purge_expired_data() from public, anon, authenticated;
grant execute on function public.delete_account(text) to service_role;

-- 매일 한국 시간 새벽 3시 17분(UTC 18시 17분)
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('purge-expired-data', '17 18 * * *', 'select public.purge_expired_data()');
