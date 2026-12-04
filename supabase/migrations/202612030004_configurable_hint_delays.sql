-- Teacher-configured release times, in whole minutes stored as seconds.
begin;

alter table private.problem_hints
  drop constraint problem_hints_check,
  add constraint problem_hints_after_seconds_check
    check (after_seconds between 0 and 10800 and after_seconds % 60 = 0);

-- Upsert by ordinal so editing retains the students' existing hint views.
create or replace function public.save_problem(payload jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare pid uuid; cid uuid; existing_class uuid; difficulty_value text; hint_delays integer[];
begin
  if jsonb_typeof(payload) <> 'object' or jsonb_typeof(payload->'hints') <> 'array'
     or jsonb_typeof(coalesce(payload->'tests','[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(payload->'tests','[]'::jsonb)) > 19
    then raise exception 'invalid_problem'; end if;
  pid := nullif(payload->>'id','')::uuid;
  cid := nullif(payload->>'authorClassId','')::uuid;
  if pid is not null then
    select classroom_id into existing_class from public.problems where id = pid;
    if not coalesce(private.owns_class(existing_class),false) then raise exception 'owner_required' using errcode = '42501'; end if;
    if cid is distinct from existing_class then raise exception 'invalid_problem'; end if;
  elsif not coalesce(private.owns_class(cid),false) then
    raise exception 'owner_required' using errcode = '42501';
  end if;
  difficulty_value := case payload->>'difficulty'
    when 'Básico' then 'basic' when 'Intermediário' then 'intermediate' when 'Avançado' then 'advanced' else null end;
  if difficulty_value is null
     or coalesce(jsonb_array_length(payload->'hints'),0) <> 3
     or exists(select 1 from jsonb_array_elements(payload->'hints') h
       where nullif(trim(h->>'text'),'') is null
          or (h ? 'afterSeconds' and jsonb_typeof(h->'afterSeconds') <> 'number'))
     or nullif(trim(payload->>'title'),'') is null
     or nullif(trim(payload->>'objective'),'') is null
     or nullif(trim(payload->>'statement'),'') is null
     or nullif(trim(payload->>'input'),'') is null
     or nullif(trim(payload->>'output'),'') is null
     or nullif(trim(payload->>'constraints'),'') is null
     or nullif(trim(payload->>'exampleInput'),'') is null
     or nullif(trim(payload->>'exampleOutput'),'') is null
     or exists(select 1 from jsonb_array_elements(coalesce(payload->'tests','[]'::jsonb)) t
       where jsonb_typeof(t) <> 'object' or jsonb_typeof(t->'stdin') <> 'string'
          or nullif(trim(t->>'expectedOutput'),'') is null)
  then raise exception 'invalid_problem'; end if;

  if pid is null then
    insert into public.problems(
      classroom_id,module_id,title,difficulty,minutes,objective,statement,input_spec,output_spec,
      constraints_spec,example_input,example_output,external_url,published
    ) values (
      cid,payload->>'moduleId',trim(payload->>'title'),difficulty_value,(payload->>'minutes')::integer,
      trim(payload->>'objective'),trim(payload->>'statement'),trim(payload->>'input'),trim(payload->>'output'),
      trim(payload->>'constraints'),payload->>'exampleInput',payload->>'exampleOutput',
      nullif(trim(payload->>'externalUrl'),''),false
    ) returning id into pid;
  else
    update public.problems set
      module_id=payload->>'moduleId',title=trim(payload->>'title'),difficulty=difficulty_value,
      minutes=(payload->>'minutes')::integer,objective=trim(payload->>'objective'),
      statement=trim(payload->>'statement'),input_spec=trim(payload->>'input'),
      output_spec=trim(payload->>'output'),constraints_spec=trim(payload->>'constraints'),
      example_input=payload->>'exampleInput',example_output=payload->>'exampleOutput',
      external_url=nullif(trim(payload->>'externalUrl'),''),updated_at=now()
    where id = pid;
  end if;
  -- The problem row is locked by the insert/update above. Older payloads that omit
  -- a delay keep the stored value on edit and use the default on creation.
  select array_agg(coalesce((h.value->>'afterSeconds')::integer, current_hint.after_seconds,
    (array[180,420,720])[h.ordinality::integer]) order by h.ordinality)
    into hint_delays
    from jsonb_array_elements(payload->'hints') with ordinality h(value,ordinality)
    left join private.problem_hints current_hint
      on current_hint.problem_id = pid and current_hint.ordinal = h.ordinality;
  if hint_delays[1] >= hint_delays[2] or hint_delays[2] >= hint_delays[3]
    then raise exception 'invalid_problem'; end if;
  insert into private.problem_hints(problem_id,ordinal,after_seconds,content)
    select pid,h.ordinality::integer,hint_delays[h.ordinality::integer],trim(h.value->>'text')
    from jsonb_array_elements(payload->'hints') with ordinality h(value,ordinality)
    on conflict (problem_id,ordinal) do update
      set after_seconds = excluded.after_seconds, content = excluded.content;
  delete from private.problem_tests where problem_id = pid;
  insert into private.problem_tests(problem_id,ordinal,stdin,expected_output,is_example)
    values (pid,1,payload->>'exampleInput',payload->>'exampleOutput',true);
  insert into private.problem_tests(problem_id,ordinal,stdin,expected_output,is_example)
    select pid,(item.ordinality + 1)::integer,item.value->>'stdin',item.value->>'expectedOutput',false
      from jsonb_array_elements(coalesce(payload->'tests','[]'::jsonb)) with ordinality item(value,ordinality);
  return pid;
exception when check_violation or foreign_key_violation or not_null_violation
  or invalid_text_representation or numeric_value_out_of_range then
  raise exception 'invalid_problem';
end; $$;

-- Compatibility RPC for callers that create and publish in one step.
create or replace function public.publish_problem(payload jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare pid uuid;
begin
  pid := public.save_problem(payload - 'id' - 'tests');
  perform public.set_problem_status(pid,'published');
  return pid;
end; $$;

-- The catalog exposes only each hint's delay.
create or replace function public.list_problems() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',pr.id,'moduleId',pr.module_id,'title',pr.title,
      'difficulty',case pr.difficulty when 'basic' then 'Básico' when 'intermediate' then 'Intermediário' else 'Avançado' end,
      'minutes',pr.minutes,'objective',pr.objective,'statement',pr.statement,
      'input',pr.input_spec,'output',pr.output_spec,'constraints',pr.constraints_spec,
      'exampleInput',pr.example_input,'exampleOutput',pr.example_output,
      'externalUrl',pr.external_url,'source','Questão da turma · ' || owner.display_name,
      'authorClassId',pr.classroom_id,'status',private.problem_status(pr),
      'hints',(
        select jsonb_agg(jsonb_build_object('afterSeconds',coalesce(h.after_seconds,
          (array[180,420,720])[n.ordinal])) order by n.ordinal)
        from generate_series(1,3) n(ordinal)
        left join private.problem_hints h on h.problem_id = pr.id and h.ordinal = n.ordinal
      )
    ) order by pr.created_at,pr.id)
    from public.problems pr
    join public.classrooms c on c.id=pr.classroom_id
    join public.profiles owner on owner.id=c.owner_id
    where (pr.published and private.can_read_class(pr.classroom_id)) or c.owner_id = auth.uid()
  ), '[]'::jsonb);
end; $$;

-- Once read, a hint stays available if the teacher moves its release later.
create or replace function public.get_hint(pid uuid, hint_number integer) returns text language plpgsql security definer set search_path = '' as $$
declare started timestamptz; hint private.problem_hints;
begin
  if not private.can_practice(pid) then raise exception 'problem_not_accessible' using errcode = '42501'; end if;
  select started_at into started from public.attempts where problem_id = pid and student_id = auth.uid();
  select * into hint from private.problem_hints where problem_id = pid and ordinal = hint_number;
  if started is null or hint.content is null or (
    now() < started + make_interval(secs => hint.after_seconds)
    and not exists(select 1 from private.hint_views v
      where v.problem_id = pid and v.student_id = auth.uid() and v.ordinal = hint_number)
  ) then raise exception 'hint_locked' using errcode = '42501'; end if;
  insert into private.hint_views(problem_id,student_id,ordinal) values(pid,auth.uid(),hint_number) on conflict do nothing;
  return hint.content;
end; $$;

commit;
