-- Deterministic classroom experiments. No arbitrary teacher code is executed.
begin;
create table private.lab_experiments (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  module_id text not null references public.modules(id),
  title text not null check (char_length(title) between 1 and 100),
  algorithm_id text not null check (algorithm_id in ('binary','bubble','linear','selection','insertion','prefix')),
  input_values integer[] not null check (cardinality(input_values) between 1 and 16),
  target integer check (target between -999 and 999),
  summary text not null check (char_length(summary) between 1 and 1500),
  prediction_prompt text not null check (char_length(prediction_prompt) between 1 and 500),
  explanation_prompt text not null check (char_length(explanation_prompt) between 1 and 500),
  problem_id uuid references public.problems(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lab_experiments_class_idx on private.lab_experiments(classroom_id);
alter table private.lab_experiments enable row level security;
revoke all on private.lab_experiments from public, anon, authenticated;

create function public.list_lab_experiments() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'id', l.id, 'classroomId', l.classroom_id, 'moduleId', l.module_id, 'title', l.title,
    'algorithmId', l.algorithm_id, 'values', to_jsonb(l.input_values), 'target', l.target,
    'summary', l.summary, 'predictionPrompt', l.prediction_prompt, 'explanationPrompt', l.explanation_prompt,
    'problemId', case when private.owns_class(l.classroom_id) or p.published then l.problem_id else null end
  )) order by l.created_at desc, l.id)
  from private.lab_experiments l left join public.problems p on p.id = l.problem_id
  where private.can_read_class(l.classroom_id)), '[]'::jsonb);
end; $$;

create function public.save_lab_experiment(payload jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  lid uuid; cid uuid; old_class uuid; pid uuid; vals integer[]; goal integer; algorithm text;
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if not private.is_teacher() then raise exception 'teacher_required' using errcode = '42501'; end if;
  if jsonb_typeof(payload) is distinct from 'object' then raise exception 'invalid_lab'; end if;
  lid := nullif(payload->>'id','')::uuid;
  cid := nullif(payload->>'classroomId','')::uuid;
  if lid is not null then
    select classroom_id into old_class from private.lab_experiments where id = lid for update;
    if old_class is null or not private.owns_class(old_class) then raise exception 'owner_required' using errcode = '42501'; end if;
    if cid is distinct from old_class then raise exception 'invalid_lab'; end if;
  end if;
  if cid is null or not private.owns_class(cid) then raise exception 'owner_required' using errcode = '42501'; end if;
  if exists(select 1 from unnest(array['moduleId','title','algorithmId','summary','predictionPrompt','explanationPrompt']) k
    where jsonb_typeof(payload->k) is distinct from 'string') then raise exception 'invalid_lab'; end if;
  if jsonb_typeof(payload->'values') is distinct from 'array' then raise exception 'invalid_lab'; end if;
  if jsonb_array_length(payload->'values') not between 1 and 16 then raise exception 'invalid_lab'; end if;
  if exists(select 1 from jsonb_array_elements(payload->'values') v
    where jsonb_typeof(v) <> 'number' or v::text !~ '^-?[0-9]+$') then raise exception 'invalid_lab'; end if;
  select array_agg(v::integer order by ord) into vals from jsonb_array_elements_text(payload->'values') with ordinality x(v,ord);
  if exists(select 1 from unnest(vals) v where v not between -999 and 999) then raise exception 'invalid_lab'; end if;
  algorithm := payload->>'algorithmId';
  if algorithm in ('binary','linear') then
    if jsonb_typeof(payload->'target') is distinct from 'number' or (payload->>'target') !~ '^-?[0-9]+$' then raise exception 'invalid_lab'; end if;
    goal := (payload->>'target')::integer;
    if goal not between -999 and 999 then raise exception 'invalid_lab'; end if;
  end if;
  if algorithm = 'binary' and exists(select 1 from generate_subscripts(vals,1) i where i > 1 and vals[i] < vals[i-1]) then raise exception 'invalid_lab'; end if;
  pid := nullif(payload->>'problemId','')::uuid;
  if pid is not null and not exists(select 1 from public.problems p where p.id = pid and p.classroom_id = cid) then raise exception 'invalid_lab'; end if;
  if lid is null then
    insert into private.lab_experiments(classroom_id,module_id,title,algorithm_id,input_values,target,summary,prediction_prompt,explanation_prompt,problem_id)
    values(cid,payload->>'moduleId',btrim(payload->>'title'),algorithm,vals,goal,btrim(payload->>'summary'),btrim(payload->>'predictionPrompt'),btrim(payload->>'explanationPrompt'),pid) returning id into lid;
  else
    update private.lab_experiments set module_id=payload->>'moduleId',title=btrim(payload->>'title'),algorithm_id=algorithm,input_values=vals,target=goal,summary=btrim(payload->>'summary'),prediction_prompt=btrim(payload->>'predictionPrompt'),explanation_prompt=btrim(payload->>'explanationPrompt'),problem_id=pid,updated_at=now() where id=lid;
  end if;
  return lid;
exception when check_violation or foreign_key_violation or not_null_violation or invalid_text_representation or numeric_value_out_of_range then raise exception 'invalid_lab';
end; $$;

create function public.delete_lab_experiment(lid uuid) returns void language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  select classroom_id into cid from private.lab_experiments where id = lid for update;
  if cid is null or not private.owns_class(cid) then raise exception 'owner_required' using errcode = '42501'; end if;
  update private.lessons set lab_id=null,updated_at=now() where classroom_id=cid and lab_id=lid::text;
  delete from private.lab_experiments where id=lid;
end; $$;

-- A lesson can reference a built-in lab or a saved lab of its own classroom.
create function private.check_lesson_lab() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.lab_id is not null and new.lab_id not in ('binary','bubble','linear','selection','insertion','prefix')
    and not exists(select 1 from private.lab_experiments l where l.id::text=new.lab_id and l.classroom_id=new.classroom_id) then
    raise exception 'invalid_lesson' using errcode = '23514';
  end if;
  return new;
end; $$;
create trigger lesson_lab_check before insert or update of lab_id,classroom_id on private.lessons for each row execute function private.check_lesson_lab();
revoke all on function private.check_lesson_lab() from public, anon, authenticated;
revoke execute on function public.list_lab_experiments(),public.save_lab_experiment(jsonb),public.delete_lab_experiment(uuid) from public, anon;
grant execute on function public.list_lab_experiments(),public.save_lab_experiment(jsonb),public.delete_lab_experiment(uuid) to authenticated;
commit;
