-- Allow authors to update title/content/author_note while the round accepts submissions.

create or replace function public.submissions_enforce_locked_columns_on_update ()
returns trigger
language plpgsql
as $$
begin
  -- Service role canonization updates status; skip column lock for that path.
  if auth.role () = 'service_role' then
    return new;
  end if;
  if new.round_id is distinct from old.round_id then
    raise exception 'cannot change submission round';
  end if;
  if new.user_id is distinct from old.user_id then
    raise exception 'cannot change submission author';
  end if;
  if new.status is distinct from old.status then
    raise exception 'cannot change submission status';
  end if;
  return new;
end;
$$;

drop trigger if exists submissions_enforce_locked_columns on public.submissions;

create trigger submissions_enforce_locked_columns
before update on public.submissions for each row
execute function public.submissions_enforce_locked_columns_on_update ();

create policy "submissions_update_own_when_open" on public.submissions for update to authenticated using (
  auth.uid () = user_id
  and exists (
    select
      1
    from
      public.rounds r
    where
      r.id = submissions.round_id
      and r.status = 'submission_open'
  )
)
with
  check (
    auth.uid () = user_id
    and exists (
      select
        1
      from
        public.rounds r
      where
        r.id = submissions.round_id
        and r.status = 'submission_open'
    )
  );
