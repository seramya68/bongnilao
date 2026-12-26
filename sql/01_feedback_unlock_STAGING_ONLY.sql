-- BNL Feedback to Unlock V1 — REVIEW BEFORE RUNNING; NEVER AUTOMATICALLY APPLIED
-- Snapshot database before running. PostgreSQL transaction for atomic schema changes.
begin;
create table if not exists public.bnl_feedback_credits (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_key text not null,
  first_review_id uuid,
  granted_at timestamptz not null default now(),
  primary key(user_id,character_key)
);
create table if not exists public.bnl_character_unlocks (
  user_id uuid not null references auth.users(id) on delete cascade,
  character_key text not null,
  unlocked_at timestamptz not null default now(),
  primary key(user_id,character_key)
);
alter table public.bnl_feedback_credits enable row level security;
alter table public.bnl_character_unlocks enable row level security;
revoke all on public.bnl_feedback_credits, public.bnl_character_unlocks from anon,authenticated;
-- Existing feedback credits backfill once; nonempty substantive feedback, played flag.
insert into public.bnl_feedback_credits(user_id,character_key,first_review_id,granted_at)
select distinct on (user_id,character_key) user_id,character_key,id,created_at
from public.character_reviews
where played is true and user_id is not null and length(trim(coalesce(comment,'')||coalesce(tips,'')||coalesce(improvement,'')))>=20
order by user_id,character_key,created_at asc
on conflict do nothing;
create or replace function public.bnl_credit_review() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.played is true and length(trim(coalesce(new.comment,'')||coalesce(new.tips,'')||coalesce(new.improvement,'')))>=20 then
   insert into public.bnl_feedback_credits(user_id,character_key,first_review_id)
   values(new.user_id,new.character_key,new.id) on conflict do nothing;
 end if;
 return new;
end $$;
drop trigger if exists bnl_review_credit_trigger on public.character_reviews;
create trigger bnl_review_credit_trigger after insert or update on public.character_reviews
for each row execute function public.bnl_credit_review();
-- Limit old public SELECT policy to admins; existing admin UI can still edit links.
drop policy if exists character_links_public_read on public.character_links;
create policy character_links_admin_read on public.character_links for select to authenticated
using (public.is_admin());
-- Keep character table public, but remove link column from public API projection.
revoke select on public.characters from anon,authenticated;
grant select(id,slug,name,category,age,job,location,quote,tags,image_folder,music_file,is_published,created_by,created_at,updated_at,user_role)
on public.characters to anon,authenticated;
-- Existing URL values in characters.ggai_url are copied before removal.
insert into public.character_links(character_key,ggai_url)
select slug,ggai_url from public.characters
where nullif(trim(ggai_url),'') is not null
on conflict (character_key) do nothing;
-- Clear legacy duplicate link column to avoid exposure from other routes.
update public.characters set ggai_url='' where ggai_url<>'';
create or replace function public.bnl_link_availability()
returns table(character_key text, available boolean)
language sql security definer set search_path='' as $$
 select cl.character_key, (length(trim(cl.ggai_url))>0) from public.character_links cl
$$;
create or replace function public.bnl_unlock_balance()
returns integer language sql security definer set search_path='' as $$
 select case when auth.uid() is null then null else greatest(0, 2+
 (select count(*) from public.bnl_feedback_credits where user_id=auth.uid())-
 (select count(*) from public.bnl_character_unlocks where user_id=auth.uid()))::integer end
$$;
create or replace function public.bnl_unlock_character(p_character_key text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_url text; v_existing boolean; v_balance integer;
begin
 if v_user is null then raise exception 'Vui lòng đăng nhập'; end if;
 if p_character_key is null or length(trim(p_character_key))=0 then raise exception 'Thiếu mã nhân vật';end if;
 perform pg_advisory_xact_lock(hashtextextended(v_user::text,20261225));
 select ggai_url into v_url from public.character_links where character_key=p_character_key;
 if nullif(trim(coalesce(v_url,'')),'') is null then raise exception 'Nhân vật chưa có link'; end if;
 select exists(select 1 from public.bnl_character_unlocks where user_id=v_user and character_key=p_character_key) into v_existing;
 v_balance:=public.bnl_unlock_balance();
 if not v_existing then
  if v_balance<=0 then raise exception 'Hết lượt mở khóa. Hãy gửi feedback hợp lệ để nhận thêm lượt';end if;
  insert into public.bnl_character_unlocks(user_id,character_key) values(v_user,p_character_key) on conflict do nothing;
  v_balance:=public.bnl_unlock_balance();
 end if;
 return jsonb_build_object('url',v_url,'already_unlocked',v_existing,'balance',v_balance);
end $$;
revoke all on function public.bnl_link_availability(),public.bnl_unlock_balance(),public.bnl_unlock_character(text) from public,anon;
grant execute on function public.bnl_link_availability() to anon,authenticated;
grant execute on function public.bnl_unlock_balance(),public.bnl_unlock_character(text) to authenticated;

-- IMPORT LINKS FROM PREVIOUS PUBLIC CHARACTERS.JS (private SQL; DO NOT upload to GitHub)
insert into public.character_links(character_key,ggai_url) values ('jamie','https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221FWn0gjiVs8zMM286wmH8VpvM_mdfZuHz%22%5D,%22action%22:%22open%22,%22userId%22:%22114658016621537334079%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing') on conflict (character_key) do update set ggai_url=case when nullif(trim(public.character_links.ggai_url),'') is null then excluded.ggai_url else public.character_links.ggai_url end;
insert into public.character_links(character_key,ggai_url) values ('minhkhai','https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%2210JVgmLKWF9hoLGeHnFo8-lC4G6sSensd%22%5D,%22action%22:%22open%22,%22userId%22:%22114658016621537334079%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing') on conflict (character_key) do update set ggai_url=case when nullif(trim(public.character_links.ggai_url),'') is null then excluded.ggai_url else public.character_links.ggai_url end;
insert into public.character_links(character_key,ggai_url) values ('haiphong','https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221qJ0hBJqK9BMx6Wvs4VAkiEqCOhPoQoja%22%5D,%22action%22:%22open%22,%22userId%22:%22114658016621537334079%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing') on conflict (character_key) do update set ggai_url=case when nullif(trim(public.character_links.ggai_url),'') is null then excluded.ggai_url else public.character_links.ggai_url end;

commit;
