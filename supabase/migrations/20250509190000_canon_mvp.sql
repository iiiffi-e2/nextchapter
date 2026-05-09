-- Canon MVP schema, RLS, RPCs, seed
-- Run with Supabase CLI or SQL editor

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid (),
  title text not null,
  slug text unique not null,
  premise text not null,
  genre text,
  tone text,
  status text not null default 'active',
  created_at timestamptz not null default now ()
);

create table public.book_rules (
  id uuid primary key default gen_random_uuid (),
  book_id uuid not null references public.books (id) on delete cascade,
  rule_text text not null,
  sort_order integer not null default 0
);

create table public.rounds (
  id uuid primary key default gen_random_uuid (),
  book_id uuid not null references public.books (id) on delete cascade,
  chapter_number integer not null,
  status text not null,
  submission_opens_at timestamptz,
  submission_closes_at timestamptz,
  voting_opens_at timestamptz,
  voting_closes_at timestamptz,
  winning_submission_id uuid,
  created_at timestamptz not null default now (),
  unique (book_id, chapter_number)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid (),
  round_id uuid not null references public.rounds (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  content text not null,
  author_note text,
  status text not null default 'submitted',
  created_at timestamptz not null default now (),
  unique (round_id, user_id)
);

alter table public.rounds
add constraint rounds_winning_submission_id_fkey foreign key (winning_submission_id) references public.submissions (id) on delete set null;

create table public.chapters (
  id uuid primary key default gen_random_uuid (),
  book_id uuid not null references public.books (id) on delete cascade,
  round_id uuid references public.rounds (id) on delete set null,
  chapter_number integer not null,
  title text not null,
  content text not null,
  author_id uuid references public.profiles (id) on delete set null,
  submission_id uuid references public.submissions (id) on delete set null,
  published_at timestamptz not null default now (),
  unique (book_id, chapter_number)
);

create table public.votes (
  id uuid primary key default gen_random_uuid (),
  round_id uuid not null references public.rounds (id) on delete cascade,
  submission_id uuid not null references public.submissions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now (),
  unique (round_id, user_id)
);

create index idx_rounds_book on public.rounds (book_id);
create index idx_submissions_round on public.submissions (round_id);
create index idx_votes_round on public.votes (round_id);
create index idx_chapters_book on public.chapters (book_id);

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------

create or replace function public.enforce_vote_not_own_submission ()
returns trigger
language plpgsql
as $$
begin
  if exists (
    select 1
    from public.submissions s
    where s.id = new.submission_id
      and s.user_id = new.user_id
  ) then
    raise exception 'Cannot vote for your own submission';
  end if;
  return new;
end;
$$;

create trigger votes_no_self_vote
before insert on public.votes
for each row
execute function public.enforce_vote_not_own_submission ();

create or replace function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uname text;
  dname text;
begin
  uname := nullif(trim(new.raw_user_meta_data ->> 'username'), '');
  if uname is null then
    uname := split_part(new.email, '@', 1);
  end if;

  dname := nullif(trim(new.raw_user_meta_data ->> 'display_name'), '');

  insert into public.profiles (id, username, display_name)
  values (new.id, uname, dname);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user ();

-- -----------------------------------------------------------------------------
-- RPCs (anonymous submissions during voting, public stats)
-- -----------------------------------------------------------------------------

create or replace function public.get_voting_submissions (p_round_id uuid)
returns table (
  id uuid,
  round_id uuid,
  title text,
  content text,
  author_note text,
  created_at timestamptz,
  status text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    s.id,
    s.round_id,
    s.title,
    s.content,
    s.author_note,
    s.created_at,
    s.status
  from public.submissions s
  join public.rounds r on r.id = s.round_id
  where s.round_id = p_round_id
    and r.status = 'voting_open'
    and (select auth.role ()) = 'authenticated';
$$;

grant execute on function public.get_voting_submissions (uuid) to authenticated;

create or replace function public.get_book_public_stats (p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select
    jsonb_build_object(
      'book_id',
      b.id,
      'title',
      b.title,
      'premise',
      b.premise,
      'genre',
      b.genre,
      'tone',
      b.tone,
      'slug',
      b.slug,
      'total_submissions',
      (
        select count(*)::integer
        from public.submissions s
        join public.rounds r on r.id = s.round_id
        where r.book_id = b.id
      ),
      'total_votes',
      (
        select count(*)::integer
        from public.votes v
        join public.rounds r on r.id = v.round_id
        where r.book_id = b.id
      ),
      'canon_chapter_count',
      (
        select count(*)::integer
        from public.chapters c
        where c.book_id = b.id
      ),
      'active_round',
      (
        select jsonb_build_object(
          'id',
          ar.id,
          'chapter_number',
          ar.chapter_number,
          'status',
          ar.status,
          'submission_opens_at',
          ar.submission_opens_at,
          'submission_closes_at',
          ar.submission_closes_at,
          'voting_opens_at',
          ar.voting_opens_at,
          'voting_closes_at',
          ar.voting_closes_at
        )
        from public.rounds ar
        where ar.book_id = b.id
          and ar.status <> 'complete'
        order by ar.chapter_number desc
        limit 1
      )
    )
  from public.books b
  where b.slug = p_slug
  limit 1;
$$;

grant execute on function public.get_book_public_stats (text) to anon, authenticated;

create or replace function public.is_username_available (p_username text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1
    from public.profiles p
    where lower(p.username) = lower(p_username)
  );
$$;

grant execute on function public.is_username_available (text) to anon, authenticated;

create or replace function public.get_round_meta_stats (p_round_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  rstatus text;
  scount integer;
  vcount integer;
begin
  select status into rstatus from public.rounds where id = p_round_id;

  if rstatus is null then
    return null;
  end if;

  select count(*)::integer into scount from public.submissions where round_id = p_round_id;
  select count(*)::integer into vcount from public.votes where round_id = p_round_id;

  return jsonb_build_object(
    'submission_count',
    scount,
    'vote_count',
    case when rstatus = 'voting_open' then null else vcount end
  );
end;
$$;

grant execute on function public.get_round_meta_stats (uuid) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.book_rules enable row level security;
alter table public.rounds enable row level security;
alter table public.chapters enable row level security;
alter table public.submissions enable row level security;
alter table public.votes enable row level security;

create policy "profiles_select_authenticated" on public.profiles for
select
  to authenticated using (true);

create policy "profiles_update_own" on public.profiles for
update to authenticated using (auth.uid () = id);

-- Insert handled by trigger; allow service role only for fixes
create policy "profiles_insert_own" on public.profiles for insert to authenticated
with
  check (auth.uid () = id);

create policy "books_select_public" on public.books for
select
  using (true);

create policy "book_rules_select_public" on public.book_rules for
select
  using (true);

create policy "rounds_select_public" on public.rounds for
select
  using (true);

create policy "chapters_select_members" on public.chapters for
select
  to authenticated using (true);

create policy "submissions_insert_own_when_open" on public.submissions for insert to authenticated
with
  check (
    auth.uid () = user_id
    and exists (
      select 1
      from public.rounds r
      where
        r.id = round_id
        and r.status = 'submission_open'
    )
  );

create policy "submissions_select_own" on public.submissions for
select
  to authenticated using (auth.uid () = user_id);

create policy "submissions_select_after_complete" on public.submissions for
select
  to authenticated using (
    exists (
      select 1
      from public.rounds r
      where
        r.id = submissions.round_id
        and r.status = 'complete'
    )
  );

create policy "votes_insert_when_voting_open" on public.votes for insert to authenticated
with
  check (
    auth.uid () = user_id
    and exists (
      select 1
      from public.rounds r
      where
        r.id = round_id
        and r.status = 'voting_open'
    )
  );

create policy "votes_select_own" on public.votes for
select
  to authenticated using (auth.uid () = user_id);

create policy "votes_select_after_complete" on public.votes for
select
  to authenticated using (
    exists (
      select 1
      from public.rounds r
      where
        r.id = votes.round_id
        and r.status = 'complete'
    )
  );

-- -----------------------------------------------------------------------------
-- Seed: The Signal Below
-- -----------------------------------------------------------------------------

insert into public.books (title, slug, premise, genre, tone, status)
values (
  'The Signal Below',
  'the-signal-below',
  'An unexplained transmission begins broadcasting from beneath the Pacific Ocean. At first, it sounds like static. Then patterns emerge. Then voices. Then names.',
  'Speculative mystery thriller',
  'Cinematic, tense, emotionally grounded, eerie, high-concept',
  'active'
);

insert into public.book_rules (book_id, rule_text, sort_order)
select
  b.id,
  x.rule_text,
  x.sort_order
from
  public.books b,
  (
    values
      (1, 'The signal originates from somewhere beneath the Pacific Ocean.'),
      (2, 'No one knows whether the source is human, alien, ancient, artificial, or something else.'),
      (3, 'Every chapter must move the story forward.'),
      (4, 'Previously published canon cannot be contradicted.'),
      (5, 'The community decides what becomes canon.')
  ) as x (sort_order, rule_text)
where
  b.slug = 'the-signal-below';

insert into public.rounds (
  book_id,
  chapter_number,
  status,
  submission_opens_at,
  submission_closes_at,
  voting_opens_at,
  voting_closes_at
)
select
  b.id,
  1,
  'submission_open',
  now() - interval '2 days',
  now() + interval '5 days',
  now() + interval '5 days',
  now() + interval '12 days'
from public.books b
where
  b.slug = 'the-signal-below';

insert into public.chapters (
  book_id,
  round_id,
  chapter_number,
  title,
  content,
  author_id,
  submission_id
)
select
  b.id,
  null,
  0,
  'Prologue — Surface Noise',
  $prologue$
The buoy listened before anyone else did.

At 03:18 local time, a routine calibration sweep picked up a whisper under the waveform—too rhythmic to be tide, too cold to be biology. The ocean did what it always does: it kept its secrets under pressure.

But the signal kept calling.

Not in words. Not yet.

Just the feeling that something beneath the Pacific had learned how to be heard.
$prologue$,
  null,
  null
from public.books b
where
  b.slug = 'the-signal-below';
