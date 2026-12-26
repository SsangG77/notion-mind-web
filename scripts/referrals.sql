-- 친구 초대 기록. Supabase SQL 편집기에서 한 번 실행(다시 실행해도 안전).
-- 앱보다 먼저 실행한다. 없으면 초대가 기록되지 않고 모두 기본 상한(1,000개)으로 보인다.
create table if not exists public.referrals (
  -- 한 계정, 한 워크스페이스는 한 번만 초대로 센다
  invited_user_id text primary key references public.app_users(id) on delete cascade,
  invited_workspace_id text not null unique,
  -- 초대한 사람이 탈퇴해도 초대받은 사람의 몫은 남는다
  inviter_user_id text references public.app_users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists referrals_inviter on public.referrals (inviter_user_id);

-- 다른 테이블과 같은 방침: RLS 켜고 정책 없음 → 서버의 service 키로만 접근
alter table public.referrals enable row level security;
