"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
type Lesson={id:string;slug:string;title:string;summary:string;duration_minutes:number;sort_order:number};
type Path={id:string;title:string;description:string;level:string;duration:string};
export default function CourseDetailPage(){
 const {slug}=useParams<{slug:string}>();
 const [path,setPath]=useState<Path|null>(null);const [lessons,setLessons]=useState<Lesson[]>([]);const [done,setDone]=useState<string[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{const sb=createClient();const {data:{user}}=await sb.auth.getUser();
 const {data:p,error:pe}=await sb.from("cp_learning_paths").select("id,title,description,level,duration").eq("slug",slug).single();
 if(pe||!p){if(live){setError("This path does not exist or is not published.");setLoading(false);}return;}
 const {data:ls,error:lessonError}=await sb.from("cp_lessons").select("id,slug,title,summary,duration_minutes,sort_order").eq("path_id",p.id).eq("published",true).order("sort_order");
 const progress=user?await sb.from("cp_lesson_progress").select("lesson_id").eq("user_id",user.id):{data:[] as {lesson_id:string}[]};
 if(!live)return;const lessonRows=(ls??[]) as Lesson[];const lessonIds=new Set(lessonRows.map(x=>x.id));setPath(p as Path);setLessons(lessonRows);setDone((progress.data??[]).map(x=>x.lesson_id).filter(id=>lessonIds.has(id)));
 if(user){const {data:enrollment}=await sb.from("cp_enrollments").select("id").eq("user_id",user.id).eq("path_id",p.id).maybeSingle();if(!enrollment)await sb.from("cp_enrollments").upsert({user_id:user.id,path_id:p.id},{onConflict:"user_id,path_id"});}
 if(lessonError)setError("Could not load lessons.");setLoading(false);
 })();return()=>{live=false;}},[slug]);
 const percent=lessons.length?Math.round(done.filter(id=>lessons.some(l=>l.id===id)).length/lessons.length*100):0;
 return <main className="feature-page" dir="rtl"><header className="feature-top"><Link href="/dashboard" className="feature-brand">C <span>CyberPath</span></Link><Link href="/courses" className="feature-back">All Paths</Link></header>
 <section className="feature-hero"><div><span className="dashboard-kicker">LEARNING PATH</span><h1>{path?.title??"Path Details"}</h1><p>{path?.description}</p></div></section>
 {loading?<section className="feature-panel">Loading lessons...</section>:error?<section className="feature-panel" role="alert">{error}</section>:<><section className="feature-panel"><div className="feature-progress-head"><div><h2>Your Path Progress</h2><p>{done.length} من {lessons.length} lessons completed</p></div><strong>{percent}%</strong></div><div className="feature-progress-track"><span style={{width:percent+"%"}}/></div><div className="feature-lesson-list">{lessons.map((l,i)=><Link href={"/lessons/"+l.id} className="feature-lesson-row" key={l.id}><span className="feature-lesson-number">{String(i+1).padStart(2,"0")}</span><span className="feature-lesson-copy"><strong>{l.title}</strong><small>{l.summary}</small></span><span className={done.includes(l.id)?"feature-enrolled":"feature-lesson-time"}>{done.includes(l.id)?"Completed":l.duration_minutes+" min"}　↗</span></Link>)}</div>{lessons.length===0&&<p>لا توجد دروس منشورة في هذا المسار حتى الآن.</p>}</section></>}
 </main>;
}
