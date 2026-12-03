"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type FeatureInfo = { title: string; english: string; description: string; icon: string };
const features: Record<string, FeatureInfo> = {
  assistant: { title: "مساعد التعلم", english: "AI Learning Assistant", description: "مساعد إرشادي يوضح المفاهيم الأساسية ويوجهك إلى الخطوة التالية.", icon: "✧" },
  ctf: { title: "تحديات CTF", english: "CTF Challenges", description: "تدرب على التفكير الأمني من خلال أسئلة تعليمية آمنة للمبتدئين.", icon: "⚑" },
  labs: { title: "المعامل الافتراضية", english: "Virtual Labs", description: "تجربة تفاعلية مبسطة للتعرف على أوامر النظام ومفاهيم الشبكات.", icon: "▣" },
  certificates: { title: "الشهادات", english: "Certificates", description: "تابع إنجازاتك ومتطلبات الحصول على شهادات إتمام المسارات.", icon: "✧" },
  community: { title: "مجتمع المتعلمين", english: "Community", description: "مساحة منظمة للتعلم وتبادل الأسئلة والخبرات.", icon: "◎" },
  planner: { title: "منظم الدراسة", english: "Study Planner", description: "قسّم أهدافك التعليمية إلى مهام صغيرة وتابع إنجازها.", icon: "▦" },
  analytics: { title: "تحليلات المنصة", english: "Admin Analytics", description: "ملخص لأعداد المحتوى المسجل في قاعدة بيانات المنصة.", icon: "◫" },
};
const safeCommands: Record<string, string> = {
  help: "الأوامر المتاحة: help, pwd, ls, whoami, ip-info. هذه بيئة تعليمية تجريبية ولا تتصل بجهاز حقيقي.",
  pwd: "/home/student/cyberpath",
  ls: "courses  notes  practice  resources",
  whoami: "student",
  "ip-info": "مفهوم تعليمي: عنوان IP يعرّف واجهة جهاز على شبكة IP. لا يتم فحص أي شبكة فعلية هنا.",
};

function Certificates() {\n  const [items,setItems] = useState<{id:string;certificate_code:string;issued_at:string;cp_learning_paths?:{title:string}|null}[]>([]);\n  useEffect(()=>{const sb=createClient();sb.auth.getUser().then(async ({data})=>{if(!data.user)return;const {data:rows}=await sb.from("cp_certificates").select("id,certificate_code,issued_at,cp_learning_paths(title)").eq("user_id",data.user.id).order("issued_at",{ascending:false});setItems((rows??[]) as typeof items);});},[]);\n  return items.length ? <div>{items.map(item=><div className="feature-certificate" key={item.id}><span>CP</span><div><strong>{item.cp_learning_paths?.title ?? "شهادة إتمام"}</strong><p>رمز الشهادة: {item.certificate_code}</p><small>{new Date(item.issued_at).toLocaleDateString("ar-EG")}</small></div></div>)}</div> : <div className="feature-certificate"><span>CP</span><div><strong>لا توجد شهادات صادرة بعد</strong><p>تظهر الشهادة هنا بعد إكمال المسار واعتمادها من الإدارة.</p></div></div>;\n}\n\nexport default function FeaturePage() {
  const params = useParams<{ feature: string }>();
  const router = useRouter();
  const slug = params.feature;
  const feature = features[slug];
  const [email, setEmail] = useState("");
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<{id:string;title:string;completed:boolean}[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [command, setCommand] = useState("help");
  const [commandOutput, setCommandOutput] = useState(safeCommands.help);
  const [choice, setChoice] = useState("");
  const [quizResult, setQuizResult] = useState("");
  const [stats, setStats] = useState({ paths: 0, lessons: 0, resources: 0 });

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.user) router.replace("/");
      else setEmail(data.user.email ?? "");
    });
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    const sb = createClient();\n    sb.auth.getUser().then(async ({data}) => { if (!data.user) return; const {data: rows} = await sb.from("cp_study_tasks").select("id,title,completed").eq("user_id",data.user.id).order("created_at",{ascending:false}); setTasks((rows ?? []) as {id:string;title:string;completed:boolean}[]); });
  }, []);

  useEffect(() => {
    if (slug !== "analytics") return;
    let active = true;
    const supabase = createClient();
    Promise.all([
      supabase.from("learning_paths").select("*", { count: "exact", head: true }),
      supabase.from("lessons").select("*", { count: "exact", head: true }),
      supabase.from("resources").select("*", { count: "exact", head: true }),
    ]).then(([paths, lessons, resources]) => {
      if (active) setStats({ paths: paths.count ?? 0, lessons: lessons.count ?? 0, resources: resources.count ?? 0 });
    });
    return () => { active = false; };
  }, [slug]);

  const quizCorrect = choice === "report";
  const title = useMemo(() => feature?.title ?? "صفحة غير موجودة", [feature]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = task.trim();
    if (!value) return;
    const next = [...tasks, value];
    setTasks(next);
    window.localStorage.setItem("cyberpath-study-tasks", JSON.stringify(next));
    setTask("");
  }
  function toggleTask(index: number) {
    const next = tasks.filter((_, i) => i !== index);
    setTasks(next);
    window.localStorage.setItem("cyberpath-study-tasks", JSON.stringify(next));
  }
  function askAssistant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = question.toLowerCase();
    if (q.includes("شبك") || q.includes("network") || q.includes("tcp")) setAnswer("ابدأ بفهم نموذج TCP/IP، ثم تعرّف على IP Address وSubnet Mask وDefault Gateway. بعد ذلك راجع الفرق بين TCP وUDP.");
    else if (q.includes("linux") || q.includes("لينكس")) setAnswer("ابدأ بأوامر التنقل الآمنة مثل pwd وls وcd، ثم تعلّم إدارة الملفات والصلاحيات في بيئة تدريبية.");
    else if (q.includes("أمن") || q.includes("cyber") || q.includes("security")) setAnswer("ابدأ بمبادئ السرية والسلامة والتوافر (CIA Triad)، ثم تعلّم كلمات المرور القوية والتحديثات والتصيد الإلكتروني.");
    else setAnswer("قسّم الموضوع إلى مفاهيم صغيرة، وابدأ بتعريفه ومثال بسيط عليه. جرّب البحث داخل مسارات التعلم والمكتبة، ثم اسأل عن مفهوم محدد.");
  }
  if (!feature) return <main className="feature-page"><Link href="/dashboard">العودة للوحة التحكم</Link><h1>{title}</h1></main>;

  return (
    <main className="feature-page" dir="rtl">
      <header className="feature-top">
        <Link href="/dashboard" className="feature-brand">C <span>CyberPath</span></Link>
        <div className="feature-user">{email}</div>
      </header>
      <section className="feature-hero">
        <div><span className="dashboard-kicker">{feature.english}</span><h1>{feature.icon} {feature.title}</h1><p>{feature.description}</p></div>
        <Link href="/dashboard" className="feature-back">لوحة التحكم ←</Link>
      </section>

      {slug === "planner" && <section className="feature-panel">
        <h2>خطة مهامك</h2><p>أضف هدفًا دراسيًا صغيرًا، واحذفه من القائمة عند إتمامه. تحفظ المهام على هذا الجهاز فقط.</p>
        <form className="feature-form" onSubmit={addTask}><input value={task} onChange={e => setTask(e.target.value)} placeholder="مثال: مراجعة أساسيات TCP/IP" maxLength={100} /><button type="submit">إضافة مهمة</button></form>
        {tasks.length ? <ul className="feature-task-list">{tasks.map(item => <li key={item.id}><span>{item.title}</span><button onClick={() => toggleTask(item.id)}>حذف</button></li>)}</ul> : <p className="feature-empty">لا توجد مهام بعد. أضف أول هدف لك.</p>}
      </section>}

      {slug === "assistant" && <section className="feature-panel">
        <h2>اسأل عن مفهوم تقني</h2><p>نسخة إرشادية أولية تعمل بإجابات تعليمية جاهزة، وليست اتصالًا بنموذج ذكاء اصطناعي خارجي.</p>
        <form className="feature-form" onSubmit={askAssistant}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="مثال: ما هو TCP/IP؟" required maxLength={240} /><button type="submit">اسأل</button></form>
        {answer && <div className="feature-answer">{answer}</div>}
      </section>}

      {slug === "ctf" && <section className="feature-panel">
        <span className="feature-tag">مبتدئ · توعية أمنية</span><h2>تحدي اكتشاف التصيد</h2><p>وصلتك رسالة تطلب كلمة المرور عبر رابط غير معروف وتدّعي أن حسابك سيتوقف. ما التصرف الأكثر أمانًا؟</p>
        <div className="feature-options">
          <button className={choice === "click" ? "selected" : ""} onClick={() => { setChoice("click"); setQuizResult("غير صحيح. لا تفتح الرابط ولا تدخل بياناتك في صفحة غير موثوقة."); }}>فتح الرابط بسرعة</button>
          <button className={choice === "report" ? "selected" : ""} onClick={() => { setChoice("report"); setQuizResult("إجابة صحيحة. لا تتفاعل مع الرابط، وتحقق من الجهة عبر موقعها الرسمي وأبلغ عن الرسالة."); }}>تجاهل الرابط والتحقق من المصدر الرسمي والإبلاغ</button>
          <button className={choice === "reply" ? "selected" : ""} onClick={() => { setChoice("reply"); setQuizResult("غير صحيح. لا ترسل أي بيانات أو معلومات شخصية ردًا على الرسالة."); }}>الرد وإرسال بيانات الحساب</button>
        </div>
        {quizResult && <div className="feature-answer">{quizResult}</div>}
        <p className="feature-footnote">التحدي تعليمي وتوعوي ولا يتضمن استهداف أنظمة أو أشخاص حقيقيين.</p>
      </section>}

      {slug === "labs" && <section className="feature-panel">
        <h2>مختبر أوامر أساسي</h2><p>محاكاة محلية لأوامر تعليمية بسيطة. لا يتم تنفيذ أوامر على جهازك أو على شبكة خارجية.</p>
        <div className="terminal-box"><div className="terminal-title">CYBERPATH · SAFE SANDBOX</div><div className="terminal-output">{commandOutput}</div><form className="feature-form" onSubmit={e => { e.preventDefault(); setCommandOutput(safeCommands[command.trim()] ?? "الأمر غير متاح في هذه المحاكاة. اكتب help لعرض الأوامر المسموحة."); }}><input value={command} onChange={e => setCommand(e.target.value)} aria-label="الأمر التجريبي" /><button type="submit">تشغيل المحاكاة</button></form></div>
      </section>}

      {slug === "certificates" && <section className="feature-panel">
        <h2>إنجازاتك التعليمية</h2><Certificates />
      </section>}

      {slug === "community" && <section className="feature-panel">
        <h2>مجتمع المتعلمين</h2><p>يمكنك الآن نشر المشاركات ومراجعة أحدث ما يشاركه المتعلمون.</p><Link className="dashboard-action" href="/community">فتح المجتمع ←</Link>
      </section>}

      {slug === "analytics" && <section className="feature-panel">
        <h2>إحصائيات المحتوى</h2><p>هذه أعداد إجمالية من الجداول المتاحة، وليست لوحة إدارة للمستخدمين أو الصلاحيات.</p><div className="feature-stats"><article><small>مسارات التعلم</small><strong>{stats.paths}</strong></article><article><small>الدروس</small><strong>{stats.lessons}</strong></article><article><small>المصادر</small><strong>{stats.resources}</strong></article></div>
      </section>}
    </main>
  );
}
