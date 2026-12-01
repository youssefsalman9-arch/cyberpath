"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Row = Record<string, unknown>;

function textValue(row: Row, keys: string[], fallback: string) {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return fallback;
}

export default function CoursesPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error: queryError } = await createClient()
        .from("learning_paths").select("*").limit(100);
      if (!active) return;
      if (queryError) setError("تعذر تحميل المسارات. قد تحتاج الجداول إلى صلاحيات قراءة (RLS) في Supabase.");
      else setItems((data ?? []) as Row[]);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link>
        <div className="dashboard-menu-label">WORKSPACE</div>
        <Link className="dashboard-nav" href="/dashboard">▦ لوحة التحكم</Link>
        <Link className="dashboard-nav active" href="/courses">⌘ مسارات التعلم</Link>
        <Link className="dashboard-nav" href="/resources">◫ المكتبة</Link>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-header">
          <div><span className="dashboard-kicker">LEARNING PATHS</span><h1>مسارات التعلم</h1></div>
          <Link className="dashboard-action" href="/dashboard">العودة للوحة التحكم</Link>
        </header>
        <section className="dashboard-welcome">
          <div><span className="dashboard-kicker">LEARN WITH DIRECTION</span><h2>اختر مسارك القادم</h2><p>المسارات المعروضة هنا يتم تحميلها مباشرة من قاعدة بيانات CyberPath.</p></div>
          <div className="welcome-symbol">⌘</div>
        </section>
        {loading ? <p className="dashboard-notice">جاري تحميل المسارات...</p> : error ? <p className="dashboard-notice" role="alert">{error}</p> : items.length === 0 ? <section className="dashboard-panel"><h3>لا توجد مسارات منشورة حتى الآن</h3><p>عند إضافة مسارات إلى قاعدة البيانات ستظهر هنا تلقائياً.</p></section> : (
          <div className="dashboard-catalog">
            {items.map((item, index) => {
              const id = textValue(item, ["id", "slug"], String(index + 1));
              return <article className="dashboard-panel catalog-card" key={id}>
                <span className="dashboard-kicker">PATH {String(index + 1).padStart(2, "0")}</span>
                <h3>{textValue(item, ["title", "name", "path_name"], "مسار تعليمي")}</h3>
                <p>{textValue(item, ["description", "summary", "overview"], "مسار تعليمي من CyberPath.")}</p>
                <div className="catalog-meta">
                  <span>{textValue(item, ["level", "difficulty"], "مستوى غير محدد")}</span>
                  <span>{textValue(item, ["duration", "estimated_duration"], "المدة غير محددة")}</span>
                </div>
              </article>;
            })}
          </div>
        )}
      </section>
    </main>
  );
}
