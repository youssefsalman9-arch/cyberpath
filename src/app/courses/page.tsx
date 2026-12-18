"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type PathRow = { id: string; slug: string; title: string; description: string; level: string; duration: string };
export default function CoursesPage() {
  const [items,setItems]=useState<PathRow[]>([]);
  const [joined,setJoined]=useState<string[]>([]);
  const [loggedIn,setLoggedIn]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState("");
  const supabase=createClient();

  useEffect(()=>{let live=true;(async()=>{
    const {data:{user}}=await supabase.auth.getUser();
    if(user)setLoggedIn(true);
    const {data:paths,error:pathError}=await supabase.from("cp_learning_paths").select("id,slug,title,description,level,duration").eq("published",true).order("sort_order");
    const {data:enrollments}=user ? await supabase.from("cp_enrollments").select("path_id").eq("user_id",user.id) : {data: [] as {path_id:string}[]};
    if(!live)return;
    if(pathError)setError("Could not load learning paths. Check that the Supabase database setup has been applied.");
    else setItems((paths??[]) as PathRow[]);
    setJoined((enrollments??[]).map(x=>x.path_id));
    setLoading(false);
  })();return()=>{live=false;};},[]);

  async function enroll(pathId:string){
    setBusy(pathId);setError("");
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){window.location.assign("/login");return;}
    const {error:insertError}=await supabase.from("cp_enrollments").upsert({user_id:user.id,path_id:pathId},{onConflict:"user_id,path_id"});
    if(insertError)setError("Could not enroll you in this path. Check the database setup and permissions.");
    else setJoined(current=>current.includes(pathId)?current:[...current,pathId]);
    setBusy("");
  }

  return <main className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link><div className="dashboard-menu-label">WORKSPACE</div><Link className="dashboard-nav" href="/dashboard">▦ Dashboard</Link><Link className="dashboard-nav active" href="/courses">⌘ Learning Paths</Link><Link className="dashboard-nav" href="/resources">◫ Library</Link></aside>
  <section className="dashboard-main"><header className="dashboard-header"><div><span className="dashboard-kicker">LEARNING PATHS</span><h1>Learning Paths</h1></div><Link className="dashboard-action" href="/dashboard">Dashboard</Link></header>
  <section className="dashboard-welcome"><div><span className="dashboard-kicker">LEARN WITH DIRECTION</span><h2>Choose Your Next Path</h2><p>Enroll in a path, study lessons in order, and track your progress step by step.</p></div><div className="welcome-symbol">⌘</div></section>
  {loading?<p className="dashboard-notice">Loading learning paths...</p>:error&&items.length===0?<p className="dashboard-notice" role="alert">{error}</p>:items.length===0?<section className="dashboard-panel"><h3>No Published Paths</h3></section>:<div className="dashboard-catalog">{items.map((item,index)=><article className="dashboard-panel catalog-card" key={item.id}><span className="dashboard-kicker">PATH {String(index+1).padStart(2,"0")}</span><h3>{item.title}</h3><p>{item.description}</p><div className="catalog-meta"><span>{item.level}</span><span>{item.duration}</span></div><div className="feature-actions"><Link className="dashboard-action" href={"/courses/"+item.slug}>View Lessons</Link>{!loggedIn?<Link className="dashboard-action" href="/login">Sign in to Enroll</Link>:joined.includes(item.id)?<span className="feature-enrolled">Already Enrolled</span>:<button className="feature-action-button" disabled={busy===item.id} onClick={()=>enroll(item.id)}>{busy===item.id?"Enrolling...":"Enroll in Path"}</button>}</div></article>)}</div>}
  {error&&items.length>0&&<p className="dashboard-notice" role="alert">{error}</p>}</section></main>;
}
