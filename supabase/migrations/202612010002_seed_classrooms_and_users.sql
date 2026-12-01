-- Initial sample teachers, students, classrooms, invite codes, and enrollments.
-- Works on both full Supabase auth schemas and the minimal local test bootstrap.
begin;

-- Ensure curriculum modules exist even when migrations run before seed.sql.
insert into public.modules(id, title, position, prerequisites) values
('foundations', 'Primeiros algoritmos', 1, '{}'),
('loops', 'Laços & simulação', 2, '{foundations}'),
('arrays', 'Vetores & strings', 3, '{loops}'),
('complexity', 'Complexidade & ordenação', 4, '{arrays}'),
('search', 'Busca binária', 5, '{complexity}'),
('pointers', 'Dois ponteiros & prefixos', 6, '{complexity}'),
('structures', 'Estruturas de dados', 7, '{arrays}'),
('recursion', 'Recursão & backtracking', 8, '{complexity}'),
('greedy', 'Algoritmos gulosos', 9, '{pointers}'),
('graphs', 'Grafos & árvores', 10, '{structures,recursion}'),
('dp', 'Programação dinâmica', 11, '{recursion,greedy}'),
('advanced', 'Além do essencial', 12, '{graphs,dp}')
on conflict (id) do nothing;

do $$
declare
  has_full_auth boolean;
  has_identities boolean;
  pw_hash text := '';
  u record;
begin
  select exists(
    select 1
    from information_schema.columns
    where table_schema = 'auth' and table_name = 'users' and column_name = 'email'
  ) into has_full_auth;

  select exists(
    select 1
    from information_schema.tables
    where table_schema = 'auth' and table_name = 'identities'
  ) into has_identities;

  if has_full_auth then
    if to_regprocedure('extensions.crypt(text,text)') is not null then
      execute $q$select extensions.crypt('ClassCode@2026', extensions.gen_salt('bf'))$q$ into pw_hash;
    elsif to_regprocedure('public.crypt(text,text)') is not null then
      execute $q$select public.crypt('ClassCode@2026', public.gen_salt('bf'))$q$ into pw_hash;
    end if;
  end if;

  for u in
    select * from (values
      ('10000000-0000-4000-8000-000000000001'::uuid, 'mariana.costa@classcode.edu.br',    'Prof. Mariana Costa',  'teacher'),
      ('10000000-0000-4000-8000-000000000002'::uuid, 'ricardo.almeida@classcode.edu.br',  'Prof. Ricardo Almeida','teacher'),
      ('10000000-0000-4000-8000-000000000003'::uuid, 'ana.lima@aluno.classcode.edu.br',   'Ana Beatriz Lima',     'student'),
      ('10000000-0000-4000-8000-000000000004'::uuid, 'bruno.souza@aluno.classcode.edu.br','Bruno Henrique Souza', 'student'),
      ('10000000-0000-4000-8000-000000000005'::uuid, 'camila.rodrigues@aluno.classcode.edu.br','Camila Rodrigues','student'),
      ('10000000-0000-4000-8000-000000000006'::uuid, 'diego.ferreira@aluno.classcode.edu.br','Diego Ferreira',    'student'),
      ('10000000-0000-4000-8000-000000000007'::uuid, 'eduarda.teixeira@aluno.classcode.edu.br','Eduarda Teixeira','student'),
      ('10000000-0000-4000-8000-000000000008'::uuid, 'felipe.nogueira@aluno.classcode.edu.br','Felipe Nogueira',  'student'),
      ('10000000-0000-4000-8000-000000000009'::uuid, 'gabriela.pereira@aluno.classcode.edu.br','Gabriela Pereira','student'),
      ('10000000-0000-4000-8000-000000000010'::uuid, 'henrique.martins@aluno.classcode.edu.br','Henrique Martins','student'),
      ('10000000-0000-4000-8000-000000000011'::uuid, 'isabela.carvalho@aluno.classcode.edu.br','Isabela Carvalho','student'),
      ('10000000-0000-4000-8000-000000000012'::uuid, 'joao.oliveira@aluno.classcode.edu.br','João Pedro Oliveira','student')
    ) as t(id, email, display_name, role)
  loop
    if has_full_auth then
      execute $q$
        insert into auth.users (
          id, instance_id, aud, role, email, encrypted_password,
          email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
          created_at, updated_at
        ) values (
          $1, '00000000-0000-0000-0000-000000000000'::uuid, 'authenticated', 'authenticated',
          $2, $3, now(), '{"provider":"email","providers":["email"]}'::jsonb,
          jsonb_build_object('display_name', $4), now(), now()
        )
        on conflict (id) do nothing
      $q$ using u.id, u.email, pw_hash, u.display_name;

      if has_identities then
        execute $q$
          insert into auth.identities (
            id, user_id, provider_id, identity_data, provider,
            last_sign_in_at, created_at, updated_at
          ) values (
            $1, $1, $2,
            jsonb_build_object('sub', $1::text, 'email', $2),
            'email', now(), now(), now()
          )
          on conflict do nothing
        $q$ using u.id, u.email;
      end if;
    else
      insert into auth.users (id, raw_user_meta_data)
      values (u.id, jsonb_build_object('display_name', u.display_name))
      on conflict (id) do nothing;
    end if;

    insert into public.profiles (id, display_name, role)
    values (u.id, u.display_name, u.role)
    on conflict (id) do update
      set display_name = excluded.display_name,
          role = excluded.role;
  end loop;
end $$;

-- Three classrooms spanning introductory, intermediate, and competitive tracks.
insert into public.classrooms (id, owner_id, name, term, created_at) values
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Algoritmos e Programação I',           '2026.2', now() - interval '30 days'),
('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Estruturas de Dados e Busca',          '2026.2', now() - interval '25 days'),
('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 'Maratona de Programação · Avançado',   '2026.2', now() - interval '20 days')
on conflict (id) do nothing;

insert into private.class_invites (classroom_id, code) values
('20000000-0000-4000-8000-000000000001', 'alg2026a'),
('20000000-0000-4000-8000-000000000002', 'eda2026b'),
('20000000-0000-4000-8000-000000000003', 'maratona26')
on conflict (classroom_id) do nothing;

-- Enrollments across the three classrooms (some students participate in two tracks).
insert into public.enrollments (classroom_id, student_id, joined_at) values
-- Turma 1: Algoritmos e Programação I (6 alunos)
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', now() - interval '28 days'),
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', now() - interval '27 days'),
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', now() - interval '26 days'),
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000006', now() - interval '24 days'),
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000007', now() - interval '22 days'),
('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000008', now() - interval '15 days'),
-- Turma 2: Estruturas de Dados e Busca (5 alunos)
('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', now() - interval '21 days'),
('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000007', now() - interval '20 days'),
('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000009', now() - interval '19 days'),
('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000010', now() - interval '18 days'),
('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000011', now() - interval '14 days'),
-- Turma 3: Maratona de Programação · Avançado (4 alunos)
('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000009', now() - interval '17 days'),
('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000010', now() - interval '16 days'),
('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000011', now() - interval '12 days'),
('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000012', now() - interval '10 days')
on conflict (classroom_id, student_id) do nothing;

commit;
