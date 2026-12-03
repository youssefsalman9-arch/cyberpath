"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Counts = { paths: number; lessons: number; resources: number; enrollments: number; completed: number };

const emptyCounts: Counts = { paths: 0, lessons: 0, resources: 0, enrollments: 0, completed: 0 };

export default function DashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [counts, setCounts] = useState<Counts>(emptyCounts);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");\n  const [pathItems, setPathItems] = useState<{id:string;title:string;slug:string}[]>([]);\n  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadDashboard() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !user) {
        router.replace("/");
        return;
      }
      setEmail(user.email ?? "");

      const tables = [
        ["learning_paths", "paths"],
        ["lessons", "lessons"],
        ["resources", "resources"],
        ["enrollments", "enrollments"],
        ["lesson_progress", "completed"],
      ] as const;

      const [results, pathResult, profileResult] = await Promise.all([Promise.all(tables.map(async ([table]) => {
        const { count, error } = await supabase.from(table).select("*", { count: "exact", head: true });
        return { count: count ?? 0, error };
      }));

      if (!active) return;
      const next = { ...emptyCounts };
      tables.forEach(([, key], index) => { next[key] = results[index].count; });
      setCounts(next);
      if (results.some((result) => result.error)) {
        setNotice("بعض إحصائيات قاعدة البيانات غير متاحة حالياً. راجع صلاحيات القراءة (RLS) للجداول.");
      }
      setLoading(false);
    }

    loadDashboard();
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/");
  }

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link>
        <div className="dashboard-menu-label">WORKSPACE</div>
        <Link className="dashboard-nav active" href="/dashboard"><span>▦</span> لوحة التحكم</Link>
        <Link className="dashboard-nav" href="/courses"><span>⌘</span> مسارات التعلم</Link>
        <Link className="dashboard-nav" href="/resources"><span>◫</span> المكتبة</Link>\n        <Link className="dashboard-nav" href="/community"><span>◎</span> المجتمع</Link>\n        {isAdmin && <Link className="dashboard-nav" href="/admin"><span>⚙</span> الإدارة</Link>}
        <a className="dashboard-nav" href="#progress"><span>◷</span> تقدمي</a>
        <div className="dashboard-side-bottom"><span className="status-dot" /> المنصة تعمل بنسخة التطوير <small>CYBERPATH 2.0</small></div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div><span className="dashboard-kicker">STUDENT WORKSPACE</span><h1>لوحة التحكم</h1></div>
          <div className="dashboard-user"><span className="dashboard-avatar">{email ? email.slice(0, 1).toUpperCase() : "C"}</span><span>{email || "حساب الطالب"}</span><button onClick={signOut}>خروج</button></div>
        </header>

        <section className="dashboard-welcome">
          <div><span className="dashboard-kicker">YOUR LEARNING JOURNEY</span><h2>أهلاً بك في CyberPath</h2><p>كل خطوة صغيرة في التعلم تقرّبك من هدفك التقني. ابدأ من الأساسيات وتقدم بالوتيرة المناسبة لك.</p></div>
          <div className="welcome-symbol">⌘</div>
        </section>

        <div className="dashboard-section-title"><div><span className="dashboard-kicker">OVERVIEW</span><h2>نظرة عامة</h2></div><span className="live-label"><i /> LIVE DATA</span></div>
        <div className="dashboard-stats">
          <article className="dashboard-stat"><span className="stat-icon">⌘</span><small>المسارات التعليمية</small><strong>{loading ? "—" : counts.paths}</strong><em>مسار متاح في المنصة</em></article>
          <article className="dashboard-stat"><span className="stat-icon">▤</span><small>الدروس</small><strong>{loading ? "—" : counts.lessons}</strong><em>درس في قاعدة البيانات</em></article>
          <article className="dashboard-stat"><span className="stat-icon">◈</span><small>المصادر</small><strong>{loading ? "—" : counts.resources}</strong><em>مصدر تعليمي</em></article>
          <article className="dashboard-stat"><span className="stat-icon">✓</span><small>التسجيلات</small><strong>{loading ? "—" : counts.enrollments}</strong><em>اشتراك في مسار</em></article>
        </div>
        {notice && <p className="dashboard-notice" role="status">{notice}</p>}

        <div className="dashboard-content-grid" id="learning">
          <section className="dashboard-panel">
            <div className="panel-heading"><div><span className="dashboard-kicker">KEEP LEARNING</span><h3>ابدأ رحلتك التعليمية</h3></div><span className="panel-icon">↗</span></div>
            <p>اختَر المجال الذي تريد بناء أساس قوي فيه، وتابع الدروس والموارد التعليمية المتاحة.</p>
            <div className="dashboard-path-list">
              {pathItems.slice(0,4).map((path,index)=><Link href={"/courses/"+path.slug} key={path.id}><span className="path-number">{String(index+1).padStart(2,"0")}</span><div><strong>{path.title}</strong><small>Learning Path</small></div><span className="path-arrow">↗</span></Link>)}
              {pathItems.length===0&&<p>لا توجد مسارات منشورة بعد.</p>}
            </div>
            <Link href="/courses" className="dashboard-action">استكشف المسارات <span>←</span></Link>
          </section>
          <section className="dashboard-panel progress-panel" id="progress">
            <div className="panel-heading"><div><span className="dashboard-kicker">YOUR ACTIVITY</span><h3>ملخص التقدم</h3></div><span className="panel-icon">◷</span></div>
            <div className="progress-ring"><div><strong>{loading ? "—" : counts.completed}</strong><small>سجل تقدم</small></div></div>
            <p>سيظهر تقدمك في الدروس هنا بعد بدء التعلم وتسجيل إنجازاتك.</p>
            <div className="progress-foot"><span>حالة الحساب</span><strong><i /> متصل</strong></div>
          </section>
        </div>

        <section className="dashboard-panel resource-panel" id="resources">
          <div className="panel-heading"><div><span className="dashboard-kicker">EXPLORE MORE</span><h3>مساحتك للتطوير</h3></div></div>
          <div className="feature-grid">
            <Link href="/features/assistant"><span>⌁</span><strong>AI Learning Assistant</strong><small>مساعد تعليمي إرشادي</small></Link>
            <Link href="/features/ctf"><span>⚑</span><strong>CTF Challenges</strong><small>تحديات توعوية آمنة</small></Link>
            <Link href="/features/labs"><span>▣</span><strong>Virtual Labs</strong><small>محاكاة أوامر تعليمية</small></Link>
            <Link href="/features/certificates"><span>✧</span><strong>Certificates</strong><small>متابعة الإنجازات</small></Link>
            <Link href="/features/community"><span>◎</span><strong>Community</strong><small>مساحة المجتمع</small></Link>
            <Link href="/features/planner"><span>▦</span><strong>Study Planner</strong><small>منظم الدراسة</small></Link>
            <Link href="/features/analytics"><span>◫</span><strong>Admin Analytics</strong><small>إحصائيات المحتوى</small></Link>
          </div>
        </section>
        <footer className="dashboard-footer"><span>© 2026 CyberPath 2.0</span><Link href="/">العودة للرئيسية</Link><span>LEARN · PRACTICE · GROW</span></footer>
      </section>
    </main>
  );
}
