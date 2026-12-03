-- CyberPath 2.0 integrity and profile permissions.
-- Safe to re-run; does not modify legacy tables.
alter table public.cp_profiles add column if not exists birth_date date;

-- Profile users may edit only their own display name and birth date.
-- Role and email cannot be changed through the public client.
revoke update on public.cp_profiles from authenticated;
grant update (display_name, birth_date) on public.cp_profiles to authenticated;

drop policy if exists "cp profile update own basic" on public.cp_profiles;
create policy "cp profile update own basic"
  on public.cp_profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Allow safe upsert operations for a user's own enrollment/progress rows.
drop policy if exists "cp enrollments own update" on public.cp_enrollments;
create policy "cp enrollments own update"
  on public.cp_enrollments for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "cp progress own update" on public.cp_lesson_progress;
create policy "cp progress own update"
  on public.cp_lesson_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, insert, update, delete on public.cp_enrollments, public.cp_lesson_progress to authenticated;
