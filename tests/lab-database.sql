\set ON_ERROR_STOP on
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select public.save_lab_experiment(jsonb_build_object('classroomId',:'cid','moduleId','search','title','Busca da turma','algorithmId','binary','values',jsonb_build_array(-3,2,2,9),'target',2,'summary','Procure um valor repetido.','predictionPrompt','Qual metade?','explanationPrompt','Por que descartar?','problemId',:'pid')) as lab_id \gset
select set_config('test.lab_id',:'lab_id',false);
select public.test_assert(exists(select 1 from jsonb_array_elements(public.list_lab_experiments()) l where l->>'id'=:'lab_id'),'owner sees saved lab');
select public.test_assert(not has_table_privilege('authenticated','private.lab_experiments','select'),'lab table readable only through RPC');
select public.test_assert(not has_function_privilege('anon','public.list_lab_experiments()','execute'),'anonymous lab listing denied');
select public.test_assert(not has_function_privilege('anon','public.save_lab_experiment(jsonb)','execute'),'anonymous lab writing denied');
select public.test_assert(not has_function_privilege('anon','public.delete_lab_experiment(uuid)','execute'),'anonymous lab deletion denied');
select public.save_lesson(jsonb_build_object('classroomId',:'cid','moduleId','search','title','Aula com experimento','content','Observe os intervalos.','labId',:'lab_id')) as lab_lesson_id \gset
select result->>'id' as other_cid from (select public.create_classroom('Outra turma laboratório','2026.2') result) q \gset
select set_config('test.other_lab_cid',:'other_cid',false);
do $$
declare base jsonb := (select l from jsonb_array_elements(public.list_lab_experiments()) l where l->>'id'=current_setting('test.lab_id')); bad jsonb;
begin
  foreach bad in array array[
    jsonb_build_object('values',jsonb_build_array(9,2)),
    jsonb_build_object('values',jsonb_build_array(1.5,2)),
    jsonb_build_object('values',jsonb_build_array(1000)),
    jsonb_build_object('values','[]'::jsonb),
    jsonb_build_object('values',(select jsonb_agg(1) from generate_series(1,17))),
    jsonb_build_object('target','x'),
    jsonb_build_object('target','null'::jsonb),
    jsonb_build_object('algorithmId','eval'),
    jsonb_build_object('predictionPrompt',''),
    jsonb_build_object('summary',''),
    jsonb_build_object('classroomId',current_setting('test.other_lab_cid'))
  ] loop
    begin perform public.save_lab_experiment(base || bad); raise exception 'invalid lab accepted'; exception when others then if sqlerrm <> 'invalid_lab' then raise; end if; end;
  end loop;
  begin perform public.save_lesson(jsonb_build_object('classroomId',current_setting('test.other_lab_cid'),'moduleId','search','title','Wrong class','content','Invalid lab association','labId',current_setting('test.lab_id'))); raise exception 'foreign classroom lab accepted'; exception when others then if sqlerrm <> 'invalid_lesson' then raise; end if; end;
  perform public.save_lab_experiment(base || jsonb_build_object('title','Busca revisada'));
end; $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000004';
select public.test_assert(not exists(select 1 from jsonb_array_elements(public.list_lab_experiments()) l where l->>'id'=:'lab_id'),'other teacher cannot read lab');
do $$ begin
  begin perform public.delete_lab_experiment(current_setting('test.lab_id')::uuid); raise exception 'other teacher deleted lab'; exception when insufficient_privilege then null; end;
  begin perform public.save_lab_experiment(jsonb_build_object('id',current_setting('test.lab_id'),'classroomId',current_setting('test.cid'))); raise exception 'other teacher edited lab'; exception when insufficient_privilege then null; end;
end; $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
select public.test_assert(not exists(select 1 from jsonb_array_elements(public.list_lab_experiments()) l where l->>'id'=:'lab_id'),'student outside class cannot read lab');
do $$ begin
  begin perform public.save_lab_experiment('{}'::jsonb); raise exception 'student created lab'; exception when insufficient_privilege then null; end;
  begin perform public.delete_lab_experiment(current_setting('test.lab_id')::uuid); raise exception 'student deleted lab'; exception when insufficient_privilege then null; end;
end; $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
select public.test_assert(exists(select 1 from jsonb_array_elements(public.list_lab_experiments()) l where l->>'id'=:'lab_id' and l->>'title'='Busca revisada'),'enrolled student sees updated lab');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select public.delete_lab_experiment(:'lab_id');
select public.test_assert(not exists(select 1 from jsonb_array_elements(public.list_lab_experiments()) l where l->>'id'=:'lab_id'),'owner deletes lab');
select public.test_assert(not ((select l from jsonb_array_elements(public.list_lessons()) l where l->>'id'=:'lab_lesson_id') ? 'labId'),'deleting lab clears lesson association');
reset role;
