-- Public certificate verification exposes only non-sensitive certificate metadata.
create or replace function public.cp_verify_certificate(p_code text)
returns table(certificate_code text, issued_at timestamptz, path_title text)
language sql
stable
security definer
set search_path = public
as $$
  select c.certificate_code, c.issued_at, p.title
  from public.cp_certificates c
  join public.cp_learning_paths p on p.id = c.path_id
  where c.certificate_code = upper(trim(p_code))
  limit 1;
$$;

revoke all on function public.cp_verify_certificate(text) from public;
grant execute on function public.cp_verify_certificate(text) to anon, authenticated;
