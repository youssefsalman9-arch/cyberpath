"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
type Resource={id:string;title:string;description:string;category:string;resource_type:string;url:string};
export default function ResourcesPage(){
 const [items,setItems]=useState<Resource[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{const sb=createClient();const {data,error:e}=await sb.from("cp_resources").select("id,title,description,category,resource_type,url").eq("published",true).order("created_at",{ascending:false});if(!live)return;if(e)setError("Could not load the library. Check that the database setup has been applied.");else setItems((data??[]) as Resource[]);setLoading(false);})();return()=>{live=false;}},[]);
 return <main className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link><div className="dashboard-menu-label">WORKSPACE</div><Link className="dashboard-nav" href="/dashboard">▦ Dashboard</Link><Link className="dashboard-nav" href="/courses">⌘ Learning Paths</Link><Link className="dashboard-nav active" href="/resources">◫ Library</Link><Link className="dashboard-nav" href="/community">◎ Community</Link></aside>
 <section className="dashboard-main"><header className="dashboard-header"><div><span className="dashboard-kicker">RESOURCE LIBRARY</span><h1>Library التعليمية</h1></div><Link className="dashboard-action" href="/dashboard">Dashboard</Link></header><section className="dashboard-welcome"><div><span className="dashboard-kicker">CURATED KNOWLEDGE</span><h2>Your Resources in One Place</h2><p>Learning references and trusted links organized by topic.</p></div><div className="welcome-symbol">◫</div></section>
 {loading?<p className="dashboard-notice">Loading resources...</p>:error?<p className="dashboard-notice" role="alert">{error}</p>:items.length===0?<section className="dashboard-panel"><h3>Library فارغة حالياً</h3></section>:<div className="dashboard-catalog">{items.map((item,i)=><article className="dashboard-panel catalog-card" key={item.id}><span className="dashboard-kicker">{item.category} · {item.resource_type}</span><h3>{item.title}</h3><p>{item.description}</p><div className="catalog-meta"><span>Learning Resource</span><a href={item.url} target="_blank" rel="noreferrer">فتح المصدر ↗</a></div></article>)}</div>}
 </section></main>;
}
