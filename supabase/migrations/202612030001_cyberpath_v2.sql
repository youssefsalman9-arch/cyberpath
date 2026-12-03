-- CyberPath 2.0 foundation migration
-- Safe to run more than once. Does not drop or overwrite existing legacy tables.
create extension if not exists pgcrypto;

create table if not exists public.cp_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'student' check (role in ('student','instructor','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.cp_handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.cp_profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'display_name',''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists cp_on_auth_user_created on auth.users;
create trigger cp_on_auth_user_created after insert on auth.users
for each row execute procedure public.cp_handle_new_user();

create or replace function public.cp_is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.cp_profiles where id = auth.uid() and role = 'admin');
$$;

create table if not exists public.cp_learning_paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  level text not null default 'Beginner',
  duration text not null default 'Self-paced',
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cp_lessons (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.cp_learning_paths(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text not null default '',
  content text not null default '',
  duration_minutes int not null default 10,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  unique(path_id, slug)
);

create table if not exists public.cp_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  path_id uuid not null references public.cp_learning_paths(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique(user_id, path_id)
);

create table if not exists public.cp_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.cp_lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique(user_id, lesson_id)
);

create table if not exists public.cp_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'General',
  resource_type text not null default 'Article',
  url text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.cp_study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.cp_community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 1500),
  created_at timestamptz not null default now()
);

create table if not exists public.cp_community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.cp_community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 800),
  created_at timestamptz not null default now()
);

create table if not exists public.cp_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  path_id uuid not null references public.cp_learning_paths(id) on delete cascade,
  certificate_code text not null unique default upper(encode(gen_random_bytes(6),'hex')),
  issued_at timestamptz not null default now(),
  unique(user_id, path_id)
);

create index if not exists cp_lessons_path_order_idx on public.cp_lessons(path_id, sort_order);
create unique index if not exists cp_resources_url_unique_idx on public.cp_resources(url);
create index if not exists cp_posts_created_idx on public.cp_community_posts(created_at desc);
create index if not exists cp_comments_post_idx on public.cp_community_comments(post_id, created_at);

alter table public.cp_profiles enable row level security;
alter table public.cp_learning_paths enable row level security;
alter table public.cp_lessons enable row level security;
alter table public.cp_enrollments enable row level security;
alter table public.cp_lesson_progress enable row level security;
alter table public.cp_resources enable row level security;
alter table public.cp_study_tasks enable row level security;
alter table public.cp_community_posts enable row level security;
alter table public.cp_community_comments enable row level security;
alter table public.cp_certificates enable row level security;

drop policy if exists "cp profile read own" on public.cp_profiles;
create policy "cp profile read own" on public.cp_profiles for select to authenticated using (id = auth.uid() or public.cp_is_admin());
drop policy if exists "cp profile update own basic" on public.cp_profiles;
create policy "cp profile update own basic" on public.cp_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = 'student');

drop policy if exists "cp paths read published" on public.cp_learning_paths;
create policy "cp paths read published" on public.cp_learning_paths for select to authenticated using (published or public.cp_is_admin());
drop policy if exists "cp paths admin manage" on public.cp_learning_paths;
create policy "cp paths admin manage" on public.cp_learning_paths for all to authenticated using (public.cp_is_admin()) with check (public.cp_is_admin());

drop policy if exists "cp lessons read published" on public.cp_lessons;
create policy "cp lessons read published" on public.cp_lessons for select to authenticated using (published or public.cp_is_admin());
drop policy if exists "cp lessons admin manage" on public.cp_lessons;
create policy "cp lessons admin manage" on public.cp_lessons for all to authenticated using (public.cp_is_admin()) with check (public.cp_is_admin());

drop policy if exists "cp enrollments own read" on public.cp_enrollments;
create policy "cp enrollments own read" on public.cp_enrollments for select to authenticated using (user_id = auth.uid() or public.cp_is_admin());
drop policy if exists "cp enrollments own insert" on public.cp_enrollments;
create policy "cp enrollments own insert" on public.cp_enrollments for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "cp enrollments own delete" on public.cp_enrollments;
create policy "cp enrollments own delete" on public.cp_enrollments for delete to authenticated using (user_id = auth.uid() or public.cp_is_admin());

drop policy if exists "cp progress own read" on public.cp_lesson_progress;
create policy "cp progress own read" on public.cp_lesson_progress for select to authenticated using (user_id = auth.uid() or public.cp_is_admin());
drop policy if exists "cp progress own insert" on public.cp_lesson_progress;
create policy "cp progress own insert" on public.cp_lesson_progress for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "cp progress own delete" on public.cp_lesson_progress;
create policy "cp progress own delete" on public.cp_lesson_progress for delete to authenticated using (user_id = auth.uid() or public.cp_is_admin());

drop policy if exists "cp resources read published" on public.cp_resources;
create policy "cp resources read published" on public.cp_resources for select to authenticated using (published or public.cp_is_admin());
drop policy if exists "cp resources admin manage" on public.cp_resources;
create policy "cp resources admin manage" on public.cp_resources for all to authenticated using (public.cp_is_admin()) with check (public.cp_is_admin());

drop policy if exists "cp tasks own manage" on public.cp_study_tasks;
create policy "cp tasks own manage" on public.cp_study_tasks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "cp posts read" on public.cp_community_posts;
create policy "cp posts read" on public.cp_community_posts for select to authenticated using (true);
drop policy if exists "cp posts insert own" on public.cp_community_posts;
create policy "cp posts insert own" on public.cp_community_posts for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "cp posts delete own" on public.cp_community_posts;
create policy "cp posts delete own" on public.cp_community_posts for delete to authenticated using (user_id = auth.uid() or public.cp_is_admin());

drop policy if exists "cp comments read" on public.cp_community_comments;
create policy "cp comments read" on public.cp_community_comments for select to authenticated using (true);
drop policy if exists "cp comments insert own" on public.cp_community_comments;
create policy "cp comments insert own" on public.cp_community_comments for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "cp comments delete own" on public.cp_community_comments;
create policy "cp comments delete own" on public.cp_community_comments for delete to authenticated using (user_id = auth.uid() or public.cp_is_admin());

drop policy if exists "cp certificates own read" on public.cp_certificates;
create policy "cp certificates own read" on public.cp_certificates for select to authenticated using (user_id = auth.uid() or public.cp_is_admin());
drop policy if exists "cp certificates admin issue" on public.cp_certificates;
create policy "cp certificates admin issue" on public.cp_certificates for insert to authenticated with check (public.cp_is_admin());

insert into public.cp_learning_paths (slug,title,description,level,duration,sort_order) values
('networking-fundamentals','أساسيات الشبكات','ابدأ بمفاهيم الشبكات وTCP/IP وعناوين IP ومكونات الاتصال.','Beginner','4 أسابيع',1),
('cybersecurity-foundations','مقدمة في الأمن السيبراني','تعرف على مبادئ الأمن والتهديدات الشائعة وأساليب الحماية.','Beginner','5 أسابيع',2),
('linux-essentials','Linux للمبتدئين','تعلم أساسيات لينكس وسطر الأوامر وإدارة الملفات.','Beginner','3 أسابيع',3)
on conflict (slug) do nothing;

insert into public.cp_lessons (path_id,slug,title,summary,content,duration_minutes,sort_order)
select p.id, l.slug, l.title, l.summary, l.content, l.minutes, l.ord
from public.cp_learning_paths p
join (values
('networking-fundamentals','network-basics','ما هي شبكة الحاسوب؟','مقدمة عن الأجهزة والروابط وتبادل البيانات.','شبكة الحاسوب هي مجموعة أجهزة تتبادل البيانات عبر وسائط اتصال وبروتوكولات مشتركة. من أمثلتها الشبكة المنزلية وشبكة المؤسسة والإنترنت. ابدأ بتمييز الأجهزة الطرفية، والمبدلات، والموجهات، ووسيط الاتصال.',12,1),
('networking-fundamentals','tcp-ip-model','نموذج TCP/IP','فهم الطبقات الأساسية في الاتصال.','يساعد نموذج TCP/IP على تنظيم الاتصال إلى طبقات: الوصول للشبكة، والإنترنت، والنقل، والتطبيق. لكل طبقة مسؤوليات وبروتوكولات. اربط أمثلة مثل IP بطبقة الإنترنت وTCP/UDP بطبقة النقل وHTTP بطبقة التطبيق.',15,2),
('networking-fundamentals','ip-addressing','مقدمة في عناوين IP','تعرف على IPv4 ودور العنوان والبوابة.','عنوان IPv4 يتكون من 32 بت ويكتب عادة بأربع خانات عشرية. قناع الشبكة يحدد جزء الشبكة وجزء المضيف، والبوابة الافتراضية هي المسار المعتاد للخروج إلى شبكات أخرى.',15,3),
('cybersecurity-foundations','cia-triad','مبادئ CIA Triad','السرية والسلامة والتوافر.','السرية تعني أن البيانات لا يطلع عليها غير المصرح لهم. السلامة تعني الحفاظ على دقة البيانات وعدم تعديلها دون تصريح. التوافر يعني إمكانية الوصول إلى الأنظمة والبيانات عند الحاجة.',12,1),
('cybersecurity-foundations','phishing-awareness','التوعية بالتصيد','التعرف على مؤشرات الرسائل الاحتيالية.','انتبه للاستعجال غير المعتاد، والروابط غير المألوفة، وطلبات كلمات المرور أو رموز التحقق. لا تستخدم الرابط الوارد؛ افتح الموقع الرسمي بنفسك، وتحقق من المرسل، وأبلغ عن الرسالة المشبوهة.',12,2),
('cybersecurity-foundations','account-security','حماية الحسابات','كلمات المرور والمصادقة متعددة العوامل.','استخدم كلمة مرور طويلة وفريدة لكل خدمة، ومدير كلمات مرور موثوقًا، وفعّل المصادقة متعددة العوامل. لا تشارك رموز التحقق، وراجع جلسات الدخول والأجهزة المرتبطة بحسابك.',10,3),
('linux-essentials','linux-intro','مقدمة إلى Linux','التعرف على نظام لينكس وتوزيعاته.','Linux نواة تستخدمها توزيعات متعددة. تختلف التوزيعات في أدوات إدارة الحزم والواجهة، لكنها تشترك في مفاهيم مثل المستخدمين والملفات والصلاحيات والعمليات.',10,1),
('linux-essentials','safe-shell-basics','أساسيات الطرفية الآمنة','التنقل وعرض الملفات.','أوامر تعليمية أساسية: pwd لعرض المسار الحالي، ls لعرض الملفات، وwhoami لعرض المستخدم الحالي. تدرب في بيئة افتراضية تملكها، وافهم الأمر قبل تنفيذه.',12,2)
) as l(path_slug,slug,title,summary,content,minutes,ord) on p.slug=l.path_slug
on conflict (path_id,slug) do nothing;

insert into public.cp_resources (title,description,category,resource_type,url) values
('دليل TCP/IP','مراجعة تعليمية لمفاهيم طبقات الشبكات والبروتوكولات.','Networking','Guide','https://www.cloudflare.com/learning/network-layer/what-is-a-computer-network/'),
('مبادئ الأمن السيبراني','مفاهيم أساسية لحماية الحسابات والبيانات.','Cybersecurity','Guide','https://www.cisa.gov/secure-our-world'),
('توثيق Ubuntu','مرجع رسمي للمبتدئين في نظام Linux.','Linux','Documentation','https://ubuntu.com/tutorials')
on conflict do nothing;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.cp_profiles, public.cp_enrollments, public.cp_lesson_progress, public.cp_study_tasks, public.cp_community_posts, public.cp_community_comments, public.cp_certificates to authenticated;
grant select, insert, update, delete on public.cp_learning_paths, public.cp_lessons, public.cp_resources to authenticated;

-- Backfill profiles for accounts that existed before this migration.
insert into public.cp_profiles (id,email,display_name)
select id,email,coalesce(raw_user_meta_data->>'display_name','') from auth.users
on conflict (id) do nothing;

-- To grant the first administrator after running this migration, run a separate
-- SQL statement in the Supabase SQL editor using the administrator's account email:
-- update public.cp_profiles set role = 'admin' where email = 'YOUR_ADMIN_EMAIL';


-- Optional personal profile details
alter table public.cp_profiles
  add column if not exists birth_date date;


-- Public guest access to the published learning catalog.
drop policy if exists "cp paths read published" on public.cp_learning_paths;
create policy "cp paths read published" on public.cp_learning_paths
  for select to anon, authenticated using (published or public.cp_is_admin());

drop policy if exists "cp lessons read published" on public.cp_lessons;
create policy "cp lessons read published" on public.cp_lessons
  for select to anon, authenticated using (published or public.cp_is_admin());

drop policy if exists "cp resources read published" on public.cp_resources;
create policy "cp resources read published" on public.cp_resources
  for select to anon, authenticated using (published or public.cp_is_admin());

grant select on public.cp_learning_paths, public.cp_lessons, public.cp_resources to anon;
