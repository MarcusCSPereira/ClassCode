-- Problem lists (listas de exercícios) per classroom: teachers organize problems into ordered
-- lists with optional descriptions and due dates; students read published lists of their classes.
begin;

create table public.problem_lists (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  due_at timestamptz,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index problem_lists_classroom_idx on public.problem_lists(classroom_id);

create table public.problem_list_items (
  list_id uuid not null references public.problem_lists(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  position integer not null check (position >= 1),
  primary key (list_id, problem_id),
  unique (list_id, position)
);
create index problem_list_items_problem_idx on public.problem_list_items(problem_id);

alter table public.problem_lists enable row level security;
alter table public.problem_list_items enable row level security;

revoke all on public.problem_lists, public.problem_list_items from public, anon, authenticated;
grant select on public.problem_lists, public.problem_list_items to authenticated;

create policy problem_list_read on public.problem_lists for select to authenticated
  using (private.owns_class(classroom_id) or (published and private.can_read_class(classroom_id)));

create policy problem_list_item_read on public.problem_list_items for select to authenticated
  using (
    exists(
      select 1
      from public.problem_lists pl
      where pl.id = list_id
        and (private.owns_class(pl.classroom_id) or (pl.published and private.can_read_class(pl.classroom_id)))
    )
  );

-- Returns lists visible to the caller (optionally filtered by classroom) with ordered problem IDs.
create function public.list_problem_lists(cid uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', pl.id,
        'classroomId', pl.classroom_id,
        'title', pl.title,
        'description', pl.description,
        'dueAt', pl.due_at,
        'published', pl.published,
        'problemIds', coalesce((
          select jsonb_agg(pli.problem_id order by pli.position)
          from public.problem_list_items pli
          join public.problems pr on pr.id = pli.problem_id
          where pli.list_id = pl.id
            and (private.owns_class(pl.classroom_id) or pr.published)
        ), '[]'::jsonb)
      )
      order by pl.due_at nulls last, pl.created_at, pl.id
    )
    from public.problem_lists pl
    where (cid is null or pl.classroom_id = cid)
      and (private.owns_class(pl.classroom_id) or (pl.published and private.can_read_class(pl.classroom_id)))
  ), '[]'::jsonb);
end; $$;

-- Creates or updates a problem list owned by the caller.
create function public.save_problem_list(payload jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  lid uuid;
  cid uuid;
  existing_class uuid;
  clean_title text;
  clean_desc text;
  due_value timestamptz;
  pub_value boolean;
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not private.is_teacher() then raise exception 'teacher_required' using errcode = '42501'; end if;
  if jsonb_typeof(payload) <> 'object'
     or jsonb_typeof(coalesce(payload->'problemIds', '[]'::jsonb)) <> 'array'
    then raise exception 'invalid_problem_list'; end if;

  lid := nullif(payload->>'id', '')::uuid;
  cid := nullif(payload->>'classroomId', '')::uuid;

  if lid is not null then
    select classroom_id into existing_class from public.problem_lists where id = lid;
    if not coalesce(private.owns_class(existing_class), false) then
      raise exception 'owner_required' using errcode = '42501';
    end if;
    if cid is distinct from existing_class then raise exception 'invalid_problem_list'; end if;
  elsif not coalesce(private.owns_class(cid), false) then
    raise exception 'owner_required' using errcode = '42501';
  end if;

  clean_title := nullif(trim(coalesce(payload->>'title', '')), '');
  clean_desc := trim(coalesce(payload->>'description', ''));
  due_value := nullif(payload->>'dueAt', '')::timestamptz;
  pub_value := coalesce((payload->>'published')::boolean, true);

  if clean_title is null or char_length(clean_title) > 120 or char_length(clean_desc) > 2000 then
    raise exception 'invalid_problem_list';
  end if;

  if lid is null then
    insert into public.problem_lists(classroom_id, title, description, due_at, published)
      values (cid, clean_title, clean_desc, due_value, pub_value)
      returning id into lid;
  else
    update public.problem_lists
       set title = clean_title,
           description = clean_desc,
           due_at = due_value,
           published = pub_value,
           updated_at = now()
     where id = lid;
  end if;

  delete from public.problem_list_items where list_id = lid;
  insert into public.problem_list_items(list_id, problem_id, position)
    select lid, (item.value)::uuid, item.ordinality::integer
    from jsonb_array_elements_text(coalesce(payload->'problemIds', '[]'::jsonb)) with ordinality item(value, ordinality)
    join public.problems pr on pr.id = (item.value)::uuid and pr.classroom_id = cid;

  return lid;
exception when check_violation or foreign_key_violation or not_null_violation
  or invalid_text_representation or unique_violation then
  raise exception 'invalid_problem_list';
end; $$;

revoke execute on function public.list_problem_lists(uuid), public.save_problem_list(jsonb) from public, anon;
grant execute on function public.list_problem_lists(uuid), public.save_problem_list(jsonb) to authenticated;

commit;
