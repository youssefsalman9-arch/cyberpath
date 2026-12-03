"use client";
import {useEffect,useState,FormEvent} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
type Post={id:string;body:string;created_at:string;user_id:string};
export default function CommunityPage(){
 const [posts,setPosts]=useState<Post[]>([]);const [body,setBody]=useState("");const [userId,setUserId]=useState("");const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function load(){const sb=createClient();const {data:{user}}=await sb.auth.getUser();if(!user){window.location.assign("/login");return;}setUserId(user.id);const {data,error:e}=await sb.from("cp_community_posts").select("id,body,created_at,user_id").order("created_at",{ascending:false}).limit(50);if(e)setError("تعذر تحميل المشاركات. تأكد من إعداد قاعدة البيانات.");else setPosts((data??[]) as Post[]);}
 useEffect(()=>{load();},[]);
 async function submit(event:FormEvent){event.preventDefault();const value=body.trim();if(value.length<2)return;setBusy(true);const {error:insertError}=await createClient().from("cp_community_posts").insert({user_id:userId,body:value});if(insertError)setError("تعذر نشر المشاركة.");else{setBody("");await load();}setBusy(false);}
 async function remove(id:string){const {error:e}=await createClient().from("cp_community_posts").delete().eq("id",id);if(e)setError("تعذر حذف المشاركة.");else setPosts(p=>p.filter(x=>x.id!==id));}
 return <main className="feature-page" dir="rtl"><header className="feature-top"><Link href="/dashboard" className="feature-brand">C <span>CyberPath</span></Link><Link href="/dashboard" className="feature-back">لوحة التحكم</Link></header><section className="feature-hero"><div><span className="dashboard-kicker">LEARN TOGETHER</span><h1>مجتمع المتعلمين</h1><p>شارك سؤالًا أو فكرة تعليمية باحترام، وتبادل المعرفة مع بقية المتعلمين.</p></div></section>
 <section className="feature-panel"><h2>اكتب مشاركة جديدة</h2><form className="feature-form feature-community-form" onSubmit={submit}><textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="اكتب سؤالك أو ما تعلمته اليوم..." maxLength={1500} required/><button disabled={busy}>{busy?"جاري النشر...":"نشر المشاركة"}</button></form>{error&&<p role="alert" className="feature-error">{error}</p>}<h2 className="feature-subhead">أحدث المشاركات</h2>{posts.length===0?<p className="feature-empty">لا توجد مشاركات حتى الآن.</p>:posts.map(post=><article className="feature-post" key={post.id}><p>{post.body}</p><small>{new Date(post.created_at).toLocaleString("ar-EG")}</small>{post.user_id===userId&&<button onClick={()=>remove(post.id)}>حذف مشاركتي</button>}</article>)}</section></main>;
}
