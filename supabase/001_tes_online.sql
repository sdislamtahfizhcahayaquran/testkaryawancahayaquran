-- Tes rekrutmen online: token pelamar, jawaban per modul, kunci jawaban (khusus HRD).

create or replace function public.is_hrd() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.recruitment_hrd where user_id = (select auth.uid()));
$$;
revoke all on function public.is_hrd() from public, anon;
grant execute on function public.is_hrd() to authenticated;

create table if not exists public.recruitment_candidates (
  id uuid primary key default gen_random_uuid(),
  token text not null unique check (token ~ '^[A-Z0-9]{8}$'),
  full_name text not null check (length(btrim(full_name)) between 1 and 120),
  position text not null default '' check (length(position) <= 120),
  contact text not null default '' check (length(contact) <= 120),
  notes text not null default '' check (length(notes) <= 2000),
  hrd_decision text not null default '' check (hrd_decision in ('', 'lolos', 'dipertimbangkan', 'tidak_lolos')),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  first_login_at timestamptz,
  finished_at timestamptz
);

create table if not exists public.recruitment_attempts (
  candidate_id uuid not null references public.recruitment_candidates(id) on delete cascade,
  module text not null check (module in ('aptitude', 'working_style', 'disc')),
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  saved_at timestamptz,
  submitted_at timestamptz,
  auto_submitted boolean not null default false,
  answers jsonb not null default '{}'::jsonb,
  primary key (candidate_id, module)
);

create table if not exists public.recruitment_answer_keys (
  module text primary key check (module in ('aptitude', 'working_style', 'disc', 'iq_categories')),
  key jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

alter table public.recruitment_candidates enable row level security;
alter table public.recruitment_attempts enable row level security;
alter table public.recruitment_answer_keys enable row level security;

revoke all on public.recruitment_candidates, public.recruitment_attempts, public.recruitment_answer_keys from anon, authenticated;
grant select, insert, update, delete on public.recruitment_candidates, public.recruitment_attempts, public.recruitment_answer_keys to authenticated;

create policy "HRD kelola pelamar" on public.recruitment_candidates for all to authenticated
  using ((select public.is_hrd())) with check ((select public.is_hrd()));
create policy "HRD kelola jawaban" on public.recruitment_attempts for all to authenticated
  using ((select public.is_hrd())) with check ((select public.is_hrd()));
create policy "HRD kelola kunci" on public.recruitment_answer_keys for all to authenticated
  using ((select public.is_hrd())) with check ((select public.is_hrd()));

-- Durasi tiap modul (menit) dan urutan pengerjaan.
create or replace function public.recruitment_module_minutes(p_module text) returns int
language sql immutable set search_path = '' as $$
  select case p_module when 'aptitude' then 30 when 'working_style' then 15 when 'disc' then 15 end;
$$;

create or replace function public.recruitment_module_order(p_module text) returns int
language sql immutable set search_path = '' as $$
  select case p_module when 'aptitude' then 1 when 'working_style' then 2 when 'disc' then 3 end;
$$;

-- Tutup otomatis modul yang waktunya sudah lewat (toleransi 60 detik untuk jaringan).
create or replace function public.recruitment_close_expired(p_candidate uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.recruitment_attempts
     set submitted_at = deadline, auto_submitted = true
   where candidate_id = p_candidate and submitted_at is null and now() > deadline + interval '60 seconds';
  update public.recruitment_candidates c
     set finished_at = coalesce(c.finished_at, now())
   where c.id = p_candidate and c.finished_at is null
     and (select count(*) from public.recruitment_attempts a where a.candidate_id = p_candidate and a.submitted_at is not null) = 3;
end $$;
revoke all on function public.recruitment_close_expired(uuid) from public, anon, authenticated;

create or replace function public.recruitment_find_candidate(p_token text) returns public.recruitment_candidates
language sql stable security definer set search_path = '' as $$
  select * from public.recruitment_candidates
   where token = upper(regexp_replace(coalesce(p_token, ''), '[^A-Za-z0-9]', '', 'g'));
$$;
revoke all on function public.recruitment_find_candidate(text) from public, anon, authenticated;

-- Pelamar: masuk dengan token, lihat status modul (tanpa skor, tanpa kunci).
create or replace function public.candidate_session(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.recruitment_candidates;
begin
  c := public.recruitment_find_candidate(p_token);
  if c.id is null then raise exception 'token_tidak_valid' using errcode = 'P0001'; end if;
  perform public.recruitment_close_expired(c.id);
  update public.recruitment_candidates set first_login_at = coalesce(first_login_at, now()) where id = c.id;
  return jsonb_build_object(
    'name', c.full_name,
    'position', c.position,
    'server_now', now(),
    'modules', (
      select jsonb_agg(jsonb_build_object(
        'module', m.module,
        'minutes', public.recruitment_module_minutes(m.module),
        'status', case when a.submitted_at is not null then 'selesai' when a.started_at is not null then 'berjalan' else 'belum' end,
        'deadline', a.deadline,
        'answers', case when a.submitted_at is null then a.answers end
      ) order by public.recruitment_module_order(m.module))
      from (values ('aptitude'), ('working_style'), ('disc')) m(module)
      left join public.recruitment_attempts a on a.candidate_id = c.id and a.module = m.module
    )
  );
end $$;

create or replace function public.candidate_start_module(p_token text, p_module text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.recruitment_candidates; a public.recruitment_attempts;
begin
  c := public.recruitment_find_candidate(p_token);
  if c.id is null then raise exception 'token_tidak_valid' using errcode = 'P0001'; end if;
  if public.recruitment_module_order(p_module) is null then raise exception 'modul_tidak_valid' using errcode = 'P0001'; end if;
  perform public.recruitment_close_expired(c.id);
  if exists (
    select 1 from (values ('aptitude'), ('working_style'), ('disc')) m(module)
    left join public.recruitment_attempts x on x.candidate_id = c.id and x.module = m.module
    where public.recruitment_module_order(m.module) < public.recruitment_module_order(p_module) and x.submitted_at is null
  ) then raise exception 'selesaikan_modul_sebelumnya' using errcode = 'P0001'; end if;

  insert into public.recruitment_attempts (candidate_id, module, deadline)
  values (c.id, p_module, now() + make_interval(mins => public.recruitment_module_minutes(p_module)))
  on conflict (candidate_id, module) do nothing;

  select * into a from public.recruitment_attempts where candidate_id = c.id and module = p_module;
  if a.submitted_at is not null then raise exception 'modul_sudah_selesai' using errcode = 'P0001'; end if;
  return jsonb_build_object('deadline', a.deadline, 'server_now', now(), 'answers', a.answers);
end $$;

create or replace function public.candidate_save_answers(p_token text, p_module text, p_answers jsonb, p_final boolean default false)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.recruitment_candidates; a public.recruitment_attempts; k text; v jsonb; max_no int;
begin
  c := public.recruitment_find_candidate(p_token);
  if c.id is null then raise exception 'token_tidak_valid' using errcode = 'P0001'; end if;
  select * into a from public.recruitment_attempts where candidate_id = c.id and module = p_module for update;
  if a.candidate_id is null then raise exception 'modul_belum_dimulai' using errcode = 'P0001'; end if;
  if a.submitted_at is not null then return jsonb_build_object('status', 'selesai'); end if;

  if now() > a.deadline + interval '60 seconds' then
    perform public.recruitment_close_expired(c.id);
    return jsonb_build_object('status', 'waktu_habis');
  end if;

  if jsonb_typeof(p_answers) <> 'object' or pg_column_size(p_answers) > 16000 then
    raise exception 'jawaban_tidak_valid' using errcode = 'P0001';
  end if;
  max_no := case p_module when 'aptitude' then 60 when 'working_style' then 30 else 24 end;
  for k, v in select * from jsonb_each(p_answers) loop
    if k !~ '^[0-9]{1,2}$' or k::int < 1 or k::int > max_no then
      raise exception 'jawaban_tidak_valid' using errcode = 'P0001';
    end if;
    if p_module = 'disc' then
      if jsonb_typeof(v) <> 'object'
         or coalesce(v->>'m', '') !~ '^[ABCD]?$' or coalesce(v->>'l', '') !~ '^[ABCD]?$' then
        raise exception 'jawaban_tidak_valid' using errcode = 'P0001';
      end if;
    elsif jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^[a-h]$' then
      raise exception 'jawaban_tidak_valid' using errcode = 'P0001';
    end if;
  end loop;

  update public.recruitment_attempts
     set answers = p_answers, saved_at = now(), submitted_at = case when p_final then now() end
   where candidate_id = c.id and module = p_module;
  perform public.recruitment_close_expired(c.id);
  return jsonb_build_object('status', case when p_final then 'selesai' else 'tersimpan' end, 'server_now', now());
end $$;

revoke all on function public.candidate_session(text) from public;
revoke all on function public.candidate_start_module(text, text) from public;
revoke all on function public.candidate_save_answers(text, text, jsonb, boolean) from public;
grant execute on function public.candidate_session(text) to anon, authenticated;
grant execute on function public.candidate_start_module(text, text) to anon, authenticated;
grant execute on function public.candidate_save_answers(text, text, jsonb, boolean) to anon, authenticated;
