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

export default function ResourcesPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error: queryError } = await createClient()
        .from("resources").select("*").limit(100);
      if (!active) return;
      if (queryError) setError("تعذر تحميل المصادر. قد تحتاج الجداول إلى صلاحيات قراءة (RLS) في Supabase.");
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
        <Link className="dashboard-nav" href="/courses">⌘ مسارات التعلم</Link>
        <Link className="dashboard-nav active" href="/resources">◫ المكتبة</Link>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-header">
          <div><span className="dashboard-kicker">RESOURCE LIBRARY</span><h1>المكتبة التعليمية</h1></div>
          <Link className="dashboard-action" href="/dashboard">العودة للوحة التحكم</Link>
        </header>
        <section className="dashboard-welcome">
          <div><span className="dashboard-kicker">CURATED KNOWLEDGE</span><h2>مصادرك في مكان واحد</h2><p>المواد والروابط التعليمية المنشورة في قاعدة بيانات CyberPath تظهر هنا.</p></div>
          <div className="welcome-symbol">◫</div>
        </section>
        {loading ? <p className="dashboard-notice">جاري تحميل المصادر...</p> : error ? <p className="dashboard-notice" role="alert">{error}</p> : items.length === 0 ? <section className="dashboard-panel"><h3>المكتبة فارغة حالياً</h3><p>عند إضافة مصادر تعليمية إلى قاعدة البيانات ستظهر هنا تلقائياً.</p></section> : (
          <div className="dashboard-catalog">
            {items.map((item, index) => {
              const id = textValue(item, ["id", "url", "link"], String(index + 1));
              const href = textValue(item, ["url", "link", "resource_url"], "");
              const title = textValue(item, ["title", "name", "resource_name"], "مصدر تعليمي");
              return <article className="dashboard-panel catalog-card" key={id}>
                <span className="dashboard-kicker">RESOURCE {String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{textValue(item, ["description", "summary", "details"], "مورد تعليمي من مكتبة CyberPath.")}</p>
                <div className="catalog-meta">
                  <span>{textValue(item, ["type", "category", "format"], "مورد تعليمي")}</span>
                  {href.startsWith("https://") || href.startsWith("http://") ? <a href={href} target="_blank" rel="noreferrer">فتح المصدر ↗</a> : <span>الرابط غير متاح</span>}
                </div>
              </article>;
            })}
          </div>
        )}
      </section>
    </main>
  );
}
