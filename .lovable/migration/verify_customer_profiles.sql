-- Run on the destination after preparation; read-only assertions.
DO $$
BEGIN
  IF has_table_privilege('anon', 'public.profiles', 'SELECT')
    OR has_table_privilege('anon', 'public.profiles', 'INSERT')
    OR has_table_privilege('anon', 'public.profiles', 'UPDATE') THEN
    RAISE EXCEPTION 'Anonymous profile access must be denied';
  END IF;
  IF NOT has_table_privilege('authenticated', 'public.profiles', 'SELECT')
    OR NOT has_table_privilege('authenticated', 'public.profiles', 'INSERT')
    OR NOT has_table_privilege('authenticated', 'public.profiles', 'UPDATE') THEN
    RAISE EXCEPTION 'Authenticated profile access grants are missing';
  END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.profiles'::regclass) THEN
    RAISE EXCEPTION 'Profile row level security must be enabled';
  END IF;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles') <> 3 THEN
    RAISE EXCEPTION 'Exactly three owner-scoped profile policies are required';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles'
    AND (roles <> ARRAY['authenticated']::name[]
      OR (cmd IN ('SELECT', 'UPDATE') AND (qual IS NULL OR qual NOT LIKE '%auth.uid()%id%'))
      OR (cmd IN ('INSERT', 'UPDATE') AND (with_check IS NULL OR with_check NOT LIKE '%auth.uid()%id%')))
  ) THEN
    RAISE EXCEPTION 'Profile policies must restrict reads and writes to the signed-in owner';
  END IF;
END $$;