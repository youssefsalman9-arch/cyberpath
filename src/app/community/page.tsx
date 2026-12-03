"use client";
import {useEffect,useState,FormEvent} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
type Post={id:string;body:string;created_at:string;user_id:string};
type Comment={id:string;post_id:string;body:string;created_at:string;user_id:string};
export default function CommunityPage(){
 const [posts,setPosts]=useState<Post[]>([]);const [comments,setComments]=useState<Comment[]>([]);const [body,setBody]=useState("");const [drafts,setDrafts]=useState<Record<string,string>>({});const [userId,setUserId]=useState("");const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function load(){
  const sb=createClient();const {data:{user}}=await sb.auth.getUser();if(!user){window.location.assign("/login");return;}setUserId(user.id);
  const {data,error:e}=await sb.from("cp_community_posts").select("id,body,created_at,user_id").order("created_at",{ascending:false}).limit(50);
  if(e){setError("تعذر تحميل المشاركات. تأكد من إعداد قاعدة البيانات.");return;}
  const rows=(data??[]) as Post[];setPosts(rows);
  if(rows.length){const {data:cs,error:ce}=await sb.from("cp_community_comments").select("id,post_id,body,created_at,user_id").in("post_id",rows.map(x=>x.id)).order("created_at",{ascending:true});if(ce)setError("تعذر تحميل التعليقات.");else setComments((cs??[]) as Comment[]);}else setComments([]);
 }
 useEffect(()=>{load();},[]);
 async function submit(event:FormEvent){event.preventDefault();const value=body.trim();if(value.length<2)return;setBusy(true);setError("");const {error:insertError}=await createClient().from("cp_community_posts").insert({user_id:userId,body:value});if(insertError)setError("تعذر نشر المشاركة.");else{setBody("");await load();}setBusy(false);}
 async function addComment(event:FormEvent,postId:string){event.preventDefault();const value=(drafts[postId]??"").trim();if(value.length<2)return;const {error:e}=await createClient().from("cp_community_comments").insert({post_id:postId,user_id:userId,body:value});if(e){setError("تعذر إضافة التعليق.");return;}setDrafts(old=>({...old,[postId]:""}));await load();}
 async function remove(id:string,table:"cp_community_posts"|"cp_community_comments"){const {error:e}=await createClient().from(table).delete().eq("id",id);if(e)setError("تعذر حذف العنصر.");else if(table==="cp_community_posts"){setPosts(p=>p.filter(x=>x.id!==id));setComments(c=>c.filter(x=>x.post_id!==id));}else setComments(c=>c.filter(x=>x.id!==id));}
 return <main className="feature-page" dir="rtl"><header className="feature-top"><Link href="/dashboard" className="feature-brand">C <span>CyberPath</span></Link><Link href="/profile" className="feature-user">♙ الحساب</Link></header><section className="feature-hero"><div><span className="dashboard-kicker">LEARN TOGETHER</span><h1>مجتمع المتعلمين</h1><p>شارك سؤالًا أو فكرة تعليمية باحترام، وتبادل المعرفة مع بقية المتعلمين.</p></div></section>
 <section className="feature-panel"><h2>اكتب مشاركة جديدة</h2><form className="feature-form feature-community-form" onSubmit={submit}><textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="اكتب سؤالك أو ما تعلمته اليوم..." maxLength={1500} required/><button disabled={busy}>{busy?"جاري النشر...":"نشر المشاركة"}</button></form>{error&&<p role="alert" className="feature-error">{error}</p>}<h2 className="feature-subhead">أحدث المشاركات</h2>{posts.length===0?<p className="feature-empty">لا توجد مشاركات حتى الآن.</p>:posts.map(post=><article className="feature-post" key={post.id}><p>{post.body}</p><small>{new Date(post.created_at).toLocaleString("ar-EG")}</small>{post.user_id===userId&&<button onClick={()=>remove(post.id,"cp_community_posts")}>حذف مشاركتي</button>}<div className="community-comments">{comments.filter(x=>x.post_id===post.id).map(comment=><div className="community-comment" key={comment.id}><p>{comment.body}</p><small>{new Date(comment.created_at).toLocaleString("ar-EG")}</small>{comment.user_id===userId&&<button onClick={()=>remove(comment.id,"cp_community_comments")}>حذف</button>}</div>)}<form className="feature-form" onSubmit={e=>addComment(e,post.id)}><input value={drafts[post.id]??""} onChange={e=>setDrafts(old=>({...old,[post.id]:e.target.value}))} placeholder="اكتب تعليقًا..." maxLength={800} required/><button>تعليق</button></form></div></article>)}</section></main>;
}
