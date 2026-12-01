begin;

create table private.lessons (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  module_id text not null references public.modules(id),
  title text not null check (char_length(title) between 1 and 100),
  content text not null check (char_length(content) between 1 and 10000),
  created_at timestamptz not null default now()
);
create index lessons_classroom_id_idx on private.lessons(classroom_id);
alter table private.lessons enable row level security;
revoke all on private.lessons from public, anon, authenticated;

create function public.list_lessons() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',l.id,'classroomId',l.classroom_id,'moduleId',l.module_id,'title',l.title,'content',l.content
    ) order by l.created_at desc,l.id)
    from private.lessons l
    where private.can_read_class(l.classroom_id)
  ), '[]'::jsonb);
end; $$;

create function public.publish_lesson(cid uuid, topic_id text, lesson_title text, lesson_content text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  lesson_id uuid;
  clean_title text := regexp_replace(lesson_title, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  clean_content text := regexp_replace(lesson_content, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not private.is_teacher() then raise exception 'teacher_required' using errcode = '42501'; end if;
  if not private.owns_class(cid) then raise exception 'owner_required' using errcode = '42501'; end if;
  insert into private.lessons(classroom_id,module_id,title,content)
    values (cid,topic_id,clean_title,clean_content) returning id into lesson_id;
  return lesson_id;
exception when check_violation or foreign_key_violation or not_null_violation then
  raise exception 'invalid_lesson';
end; $$;

revoke execute on function public.list_lessons(), public.publish_lesson(uuid,text,text,text) from public, anon;
grant execute on function public.list_lessons(), public.publish_lesson(uuid,text,text,text) to authenticated;

commit;
