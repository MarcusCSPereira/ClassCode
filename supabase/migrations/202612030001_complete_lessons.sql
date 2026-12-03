-- Entrega 5, CC-27: complete lessons. A lesson gains a date, learning objectives, a code
-- example, linked challenges of its classroom, a visual lab and external materials, and the
-- owner can edit and delete it. publish_lesson (202611300001) keeps working for old clients.
begin;

alter table private.lessons
  add column scheduled_for date,
  add column objectives text[] not null default '{}' check (cardinality(objectives) <= 6),
  add column code_example text not null default '' check (char_length(code_example) <= 5000),
  add column lab_id text check (lab_id ~ '^[a-z0-9-]{1,64}$'),
  add column materials jsonb not null default '[]'::jsonb
    check (jsonb_typeof(materials) = 'array' and jsonb_array_length(materials) <= 6),
  add column updated_at timestamptz not null default now();

-- Ordered challenges of the lesson; they must belong to the lesson's classroom.
create table private.lesson_problems (
  lesson_id uuid not null references private.lessons(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  position integer not null check (position between 1 and 10),
  primary key (lesson_id, problem_id),
  unique (lesson_id, position)
);
create index lesson_problems_problem_idx on private.lesson_problems(problem_id);
alter table private.lesson_problems enable row level security;
revoke all on private.lesson_problems from public, anon, authenticated;

-- Students only receive published challenges; the owner also sees drafts it linked.
create or replace function public.list_lessons() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', l.id,
      'classroomId', l.classroom_id,
      'moduleId', l.module_id,
      'title', l.title,
      'content', l.content,
      'scheduledFor', l.scheduled_for,
      'objectives', to_jsonb(l.objectives),
      'codeExample', nullif(l.code_example, ''),
      'labId', l.lab_id,
      'materials', l.materials,
      'problemIds', coalesce((
        select jsonb_agg(lp.problem_id order by lp.position)
        from private.lesson_problems lp
        join public.problems p on p.id = lp.problem_id
        where lp.lesson_id = l.id and (private.owns_class(l.classroom_id) or p.published)
      ), '[]'::jsonb),
      'updatedAt', l.updated_at
    )) order by l.scheduled_for desc nulls last, l.created_at desc, l.id)
    from private.lessons l
    where private.can_read_class(l.classroom_id)
  ), '[]'::jsonb);
end; $$;

-- Creates (no id) or edits an owned lesson. The classroom of a lesson never changes.
create function public.save_lesson(payload jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  lid uuid;
  cid uuid;
  current_class uuid;
  goals text[];
  links jsonb;
  pids uuid[];
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not private.is_teacher() then raise exception 'teacher_required' using errcode = '42501'; end if;
  if jsonb_typeof(payload) <> 'object' then raise exception 'invalid_lesson'; end if;
  lid := nullif(payload->>'id', '')::uuid;
  cid := nullif(payload->>'classroomId', '')::uuid;
  if lid is not null then
    select classroom_id into current_class from private.lessons where id = lid;
    if current_class is null or not private.owns_class(current_class) then
      raise exception 'owner_required' using errcode = '42501';
    end if;
    if cid is distinct from current_class then raise exception 'invalid_lesson'; end if;
  elsif cid is null or not private.owns_class(cid) then
    raise exception 'owner_required' using errcode = '42501';
  end if;

  if jsonb_typeof(coalesce(payload->'objectives', '[]')) <> 'array'
     or jsonb_typeof(coalesce(payload->'materials', '[]')) <> 'array'
     or jsonb_typeof(coalesce(payload->'problemIds', '[]')) <> 'array' then
    raise exception 'invalid_lesson';
  end if;
  select coalesce(array_agg(btrim(v) order by ord), '{}') into goals
    from jsonb_array_elements_text(coalesce(payload->'objectives', '[]')) with ordinality as o(v, ord)
    where btrim(v) <> '';
  if cardinality(goals) > 6 or exists(select 1 from unnest(goals) g where char_length(g) > 200) then
    raise exception 'invalid_lesson';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('label', btrim(m->>'label'), 'url', btrim(m->>'url')) order by ord), '[]')
    into links
    from jsonb_array_elements(coalesce(payload->'materials', '[]')) with ordinality as x(m, ord);
  if jsonb_array_length(links) > 6 or exists(
    select 1 from jsonb_array_elements(links) m
    where char_length(coalesce(m->>'label', '')) not between 1 and 100
       or char_length(coalesce(m->>'url', '')) > 500
       or coalesce(m->>'url', '') !~ '^https?://[^[:space:]]+$'
  ) then
    raise exception 'invalid_lesson';
  end if;
  select coalesce(array_agg(v::uuid order by ord), '{}') into pids
    from jsonb_array_elements_text(coalesce(payload->'problemIds', '[]')) with ordinality as p(v, ord);
  if cardinality(pids) > 10
     or cardinality(pids) <> (select count(distinct x) from unnest(pids) x)
     or exists(
       select 1 from unnest(pids) x
       where not exists(select 1 from public.problems pr where pr.id = x and pr.classroom_id = cid)
     ) then
    raise exception 'invalid_lesson';
  end if;

  if lid is null then
    insert into private.lessons(classroom_id, module_id, title, content, scheduled_for, objectives, code_example, lab_id, materials)
    values (
      cid, payload->>'moduleId', btrim(coalesce(payload->>'title', '')), btrim(coalesce(payload->>'content', '')),
      nullif(payload->>'scheduledFor', '')::date, goals, coalesce(payload->>'codeExample', ''),
      nullif(payload->>'labId', ''), links
    )
    returning id into lid;
  else
    update private.lessons set
      module_id = payload->>'moduleId',
      title = btrim(coalesce(payload->>'title', '')),
      content = btrim(coalesce(payload->>'content', '')),
      scheduled_for = nullif(payload->>'scheduledFor', '')::date,
      objectives = goals,
      code_example = coalesce(payload->>'codeExample', ''),
      lab_id = nullif(payload->>'labId', ''),
      materials = links,
      updated_at = now()
    where id = lid;
  end if;
  delete from private.lesson_problems where lesson_id = lid;
  insert into private.lesson_problems(lesson_id, problem_id, position)
    select lid, x, ord from unnest(pids) with ordinality as u(x, ord);
  return lid;
exception
  when check_violation or foreign_key_violation or not_null_violation or invalid_text_representation
    or invalid_datetime_format or datetime_field_overflow then
    raise exception 'invalid_lesson';
end; $$;

create function public.delete_lesson(lid uuid) returns void language plpgsql security definer set search_path = '' as $$
declare current_class uuid;
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  select classroom_id into current_class from private.lessons where id = lid;
  if current_class is null or not private.owns_class(current_class) then
    raise exception 'owner_required' using errcode = '42501';
  end if;
  delete from private.lessons where id = lid;
end; $$;

revoke execute on function public.save_lesson(jsonb), public.delete_lesson(uuid) from public, anon;
grant execute on function public.save_lesson(jsonb), public.delete_lesson(uuid) to authenticated;

commit;
