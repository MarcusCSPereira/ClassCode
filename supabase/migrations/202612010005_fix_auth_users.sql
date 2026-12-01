-- Ensure seeded auth.users and auth.identities rows are compatible with Supabase GoTrue
-- (non-null empty string tokens, valid bcrypt password hash, and email_verified identity data).
begin;

do $$
declare
  has_full_auth boolean;
  has_identities boolean;
  pw_hash text := '';
  col_name text;
begin
  select exists(
    select 1
    from information_schema.columns
    where table_schema = 'auth' and table_name = 'users' and column_name = 'email'
  ) into has_full_auth;

  if not has_full_auth then
    return;
  end if;

  if to_regprocedure('extensions.crypt(text,text)') is null
     and to_regprocedure('public.crypt(text,text)') is null then
    begin
      create extension if not exists pgcrypto with schema extensions;
    exception when others then
      null;
    end;
  end if;

  if to_regprocedure('extensions.crypt(text,text)') is not null then
    execute $q$select extensions.crypt('ClassCode@2026', extensions.gen_salt('bf'))$q$ into pw_hash;
  elsif to_regprocedure('public.crypt(text,text)') is not null then
    execute $q$select public.crypt('ClassCode@2026', public.gen_salt('bf'))$q$ into pw_hash;
  end if;

  if pw_hash is not null and pw_hash <> '' then
    execute $q$
      update auth.users
         set encrypted_password = $1,
             email_confirmed_at = coalesce(email_confirmed_at, now()),
             aud = coalesce(nullif(aud, ''), 'authenticated'),
             role = coalesce(nullif(role, ''), 'authenticated'),
             updated_at = now()
       where id between '10000000-0000-4000-8000-000000000001'::uuid
                    and '10000000-0000-4000-8000-000000000012'::uuid
    $q$ using pw_hash;
  end if;

  -- GoTrue scans string token columns without sql.NullString in several versions; NULL causes 500.
  for col_name in
    select column_name
    from information_schema.columns
    where table_schema = 'auth'
      and table_name = 'users'
      and data_type in ('character varying', 'text')
      and column_name in (
        'confirmation_token',
        'recovery_token',
        'email_change_token_new',
        'email_change_token_current',
        'email_change',
        'phone_change',
        'phone_change_token',
        'reauthentication_token'
      )
  loop
    execute format(
      'update auth.users set %I = coalesce(%I, '''') where id between ''10000000-0000-4000-8000-000000000001''::uuid and ''10000000-0000-4000-8000-000000000012''::uuid',
      col_name,
      col_name
    );
  end loop;

  select exists(
    select 1
    from information_schema.tables
    where table_schema = 'auth' and table_name = 'identities'
  ) into has_identities;

  if has_identities then
    execute $q$
      update auth.identities i
         set provider_id = i.user_id::text,
             identity_data = jsonb_build_object(
               'sub', i.user_id::text,
               'email', u.email,
               'email_verified', true,
               'phone_verified', false
             ),
             updated_at = now()
        from auth.users u
       where u.id = i.user_id
         and i.provider = 'email'
         and i.user_id between '10000000-0000-4000-8000-000000000001'::uuid
                           and '10000000-0000-4000-8000-000000000012'::uuid
    $q$;
  end if;
end $$;

commit;
