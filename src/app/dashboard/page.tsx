"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
type Counts={paths:number;lessons:number;resources:number;enrollments:number;completed:number};
type Path={id:string;title:string;slug:string};
const empty:Counts={paths:0,lessons:0,resources:0,enrollments:0,completed:0};
export default function DashboardPage(){
 const router=useRouter();const [email,setEmail]=useState("");const [counts,setCounts]=useState(empty);const [paths,setPaths]=useState<Path[]>([]);const [isAdmin,setIsAdmin]=useState(false);const [loading,setLoading]=useState(true);const [notice,setNotice]=useState("");
 useEffect(()=>{let live=true;(async()=>{const sb=createClient();const {data:{user},error:userError}=await sb.auth.getUser();if(!live)return;if(userError||!user){router.replace("/");return;}setEmail(user.email??"");
 const [p,l,r,e,c,ps,profile]=await Promise.all([
 sb.from("cp_learning_paths").select("*",{count:"exact",head:true}),
 sb.from("cp_lessons").select("*",{count:"exact",head:true}),
 sb.from("cp_resources").select("*",{count:"exact",head:true}),
 sb.from("cp_enrollments").select("*",{count:"exact",head:true}).eq("user_id",user.id),
 sb.from("cp_lesson_progress").select("*",{count:"exact",head:true}).eq("user_id",user.id),
 sb.from("cp_learning_paths").select("id,title,slug").eq("published",true).order("sort_order"),
 sb.from("cp_profiles").select("role").eq("id",user.id).single()
 ]);
 if(!live)return;setCounts({paths:p.count??0,lessons:l.count??0,resources:r.count??0,enrollments:e.count??0,completed:c.count??0});setPaths((ps.data??[]) as Path[]);setIsAdmin(profile.data?.role==="admin");
 if([p,l,r,e,c,ps,profile].some(x=>x.error))setNotice("بعض البيانات لم تُحمّل. تأكد من تشغيل إعداد قاعدة البيانات في Supabase.");setLoading(false);
 })();return()=>{live=false;}},[router]);
 async function signOut(){await createClient().auth.signOut();router.replace("/");}
 return <main className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link><div className="dashboard-menu-label">WORKSPACE</div><Link className="dashboard-nav active" href="/dashboard">▦ لوحة التحكم</Link><Link className="dashboard-nav" href="/courses">⌘ مسارات التعلم</Link><Link className="dashboard-nav" href="/resources">◫ المكتبة</Link><Link className="dashboard-nav" href="/community">◎ المجتمع</Link>{isAdmin&&<Link className="dashboard-nav" href="/admin">⚙ الإدارة</Link>}<a className="dashboard-nav" href="#progress">◷ تقدمي</a><div className="dashboard-side-bottom"><span className="status-dot"/> نسخة CyberPath 2.0<small>LEARN · PRACTICE · GROW</small></div></aside>
 <section className="dashboard-main"><header className="dashboard-header"><div><span className="dashboard-kicker">STUDENT WORKSPACE</span><h1>لوحة التحكم</h1></div><div className="dashboard-user"><span className="dashboard-avatar">{email?email.slice(0,1).toUpperCase():"C"}</span><span>{email||"حساب الطالب"}</span><button onClick={signOut}>خروج</button></div></header>
 <section className="dashboard-welcome"><div><span className="dashboard-kicker">YOUR LEARNING JOURNEY</span><h2>أهلاً بك في CyberPath</h2><p>تابع مساراتك ودروسك ومهامك التعليمية من مكان واحد.</p></div><div className="welcome-symbol">⌘</div></section>
 <div className="dashboard-section-title"><div><span className="dashboard-kicker">OVERVIEW</span><h2>نظرة عامة</h2></div><span className="live-label"><i/> LIVE DATA</span></div>
 <div className="dashboard-stats"><article className="dashboard-stat"><span className="stat-icon">⌘</span><small>المسارات التعليمية</small><strong>{loading?"—":counts.paths}</strong><em>مسار منشور</em></article><article className="dashboard-stat"><span className="stat-icon">▤</span><small>الدروس</small><strong>{loading?"—":counts.lessons}</strong><em>درس متاح</em></article><article className="dashboard-stat"><span className="stat-icon">◈</span><small>المصادر</small><strong>{loading?"—":counts.resources}</strong><em>مصدر تعليمي</em></article><article className="dashboard-stat"><span className="stat-icon">✓</span><small>مساراتي</small><strong>{loading?"—":counts.enrollments}</strong><em>مسار مسجل به</em></article></div>
 {notice&&<p className="dashboard-notice" role="status">{notice}</p>}
 <div className="dashboard-content-grid" id="learning"><section className="dashboard-panel"><div className="panel-heading"><div><span className="dashboard-kicker">KEEP LEARNING</span><h3>مسارات التعلم</h3></div><span className="panel-icon">↗</span></div><p>اختر مسارًا وابدأ الدروس بالترتيب المناسب.</p><div className="dashboard-path-list">{paths.slice(0,5).map((p,i)=><Link href={"/courses/"+p.slug} key={p.id}><span className="path-number">{String(i+1).padStart(2,"0")}</span><div><strong>{p.title}</strong><small>Learning Path</small></div><span className="path-arrow">↗</span></Link>)}{paths.length===0&&<p>لا توجد مسارات منشورة حاليًا.</p>}</div><Link href="/courses" className="dashboard-action">استكشف جميع المسارات ←</Link></section>
 <section className="dashboard-panel progress-panel" id="progress"><div className="panel-heading"><div><span className="dashboard-kicker">YOUR ACTIVITY</span><h3>ملخص التقدم</h3></div><span className="panel-icon">◷</span></div><div className="progress-ring"><div><strong>{loading?"—":counts.completed}</strong><small>درس مكتمل</small></div></div><p>تُحتسب الدروس المكتملة بعد الضغط على زر إكمال الدرس.</p><div className="progress-foot"><span>حالة الحساب</span><strong><i/> متصل</strong></div></section></div>
 <section className="dashboard-panel resource-panel"><div className="panel-heading"><div><span className="dashboard-kicker">EXPLORE MORE</span><h3>مساحتك للتطوير</h3></div></div><div className="feature-grid"><Link href="/features/assistant"><span>⌁</span><strong>AI Learning Assistant</strong><small>مساعد إرشادي</small></Link><Link href="/features/ctf"><span>⚑</span><strong>CTF Challenges</strong><small>تحديات توعوية</small></Link><Link href="/features/labs"><span>▣</span><strong>Virtual Labs</strong><small>محاكاة آمنة</small></Link><Link href="/features/certificates"><span>✧</span><strong>Certificates</strong><small>شهادات الإنجاز</small></Link><Link href="/community"><span>◎</span><strong>Community</strong><small>مجتمع المتعلمين</small></Link><Link href="/features/planner"><span>▦</span><strong>Study Planner</strong><small>منظم الدراسة</small></Link>{isAdmin&&<Link href="/admin"><span>◫</span><strong>Admin Analytics</strong><small>إدارة المحتوى</small></Link>}</div></section>
 <footer className="dashboard-footer"><span>© 2026 CyberPath 2.0</span><Link href="/">العودة للرئيسية</Link><span>LEARN · PRACTICE · GROW</span></footer></section></main>;
}
