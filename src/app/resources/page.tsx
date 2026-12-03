"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
type Resource={id:string;title:string;description:string;category:string;resource_type:string;url:string};
export default function ResourcesPage(){
 const [items,setItems]=useState<Resource[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{const sb=createClient();const {data,error:e}=await sb.from("cp_resources").select("id,title,description,category,resource_type,url").eq("published",true).order("created_at",{ascending:false});if(!live)return;if(e)setError("تعذر تحميل المكتبة. تأكد من تشغيل ملف إعداد قاعدة البيانات.");else setItems((data??[]) as Resource[]);setLoading(false);})();return()=>{live=false;}},[]);
 return <main className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link><div className="dashboard-menu-label">WORKSPACE</div><Link className="dashboard-nav" href="/dashboard">▦ لوحة التحكم</Link><Link className="dashboard-nav" href="/courses">⌘ مسارات التعلم</Link><Link className="dashboard-nav active" href="/resources">◫ المكتبة</Link><Link className="dashboard-nav" href="/community">◎ المجتمع</Link></aside>
 <section className="dashboard-main"><header className="dashboard-header"><div><span className="dashboard-kicker">RESOURCE LIBRARY</span><h1>المكتبة التعليمية</h1></div><Link className="dashboard-action" href="/dashboard">لوحة التحكم</Link></header><section className="dashboard-welcome"><div><span className="dashboard-kicker">CURATED KNOWLEDGE</span><h2>مصادرك في مكان واحد</h2><p>مراجع تعليمية وروابط موثوقة مرتبة حسب المجال.</p></div><div className="welcome-symbol">◫</div></section>
 {loading?<p className="dashboard-notice">جاري تحميل المصادر...</p>:error?<p className="dashboard-notice" role="alert">{error}</p>:items.length===0?<section className="dashboard-panel"><h3>المكتبة فارغة حالياً</h3></section>:<div className="dashboard-catalog">{items.map((item,i)=><article className="dashboard-panel catalog-card" key={item.id}><span className="dashboard-kicker">{item.category} · {item.resource_type}</span><h3>{item.title}</h3><p>{item.description}</p><div className="catalog-meta"><span>مورد تعليمي</span><a href={item.url} target="_blank" rel="noreferrer">فتح المصدر ↗</a></div></article>)}</div>}
 </section></main>;
}
