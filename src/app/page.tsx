"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const copy = {
  ar: {
    nav: ["الرئيسية", "مسارات التعلم", "المكتبة", "عن المنصة"],
    eyebrow: "منصتك لبناء مستقبلك التقني", title: "ابدأ رحلتك في عالم", accent: "الأمن السيبراني",
    desc: "اتعلم خطوة بخطوة، نظّم تقدمك، واكتسب المهارات التقنية من خلال مسارات واضحة ومصادر تعليمية مختارة.",
    start: "استكشف مسارات التعلم", explore: "اعرف المزيد", paths: "مسارات تعليمية", lessons: "دروس منظمة", resources: "مصادر موثوقة",
    section: "ابدأ من الأساس، وتقدم بثقة", sub: "مسارات مصممة لتساعدك على الانتقال من المفاهيم الأساسية إلى التطبيق العملي الآمن.",
    cards: [["أساسيات الشبكات","افهم TCP/IP و IP Addressing ومكونات الشبكات."],["مقدمة في الأمن السيبراني","تعرف على المفاهيم الأساسية ومبادئ الحماية."],["Linux للمبتدئين","تعلم سطر الأوامر وإدارة النظام خطوة بخطوة."]],
    footer: "التعلم رحلة مستمرة. ابدأ بخطوتك الأولى اليوم.", login: "تسجيل الدخول", signup: "إنشاء حساب", email: "البريد الإلكتروني", password: "كلمة المرور",
    submitLogin: "دخول", submitSignup: "إنشاء الحساب", switchSignup: "ليس لديك حساب؟ أنشئ حساباً", switchLogin: "لديك حساب بالفعل؟ سجّل الدخول",
    close: "إغلاق", logout: "تسجيل الخروج", welcome: "مرحباً بك", authReady: "تم تسجيل الدخول بنجاح.",
    authError: "تعذر إتمام العملية. راجع البيانات وحاول مرة أخرى.", configError: "إعدادات قاعدة البيانات لم تكتمل بعد. أضف مفاتيح Supabase في Vercel.",
    confirm: "تم إنشاء الحساب. إذا كان تأكيد البريد مفعلاً، افتح رسالة التأكيد التي وصلتك."
  },
  en: {
    nav: ["Home", "Learning Paths", "Library", "About"], eyebrow: "Your platform for a stronger tech future",
    title: "Start your journey in", accent: "Cybersecurity", desc: "Learn step by step, track your progress, and build technical skills through clear paths and curated learning resources.",
    start: "Explore learning paths", explore: "Learn more", paths: "Learning paths", lessons: "Structured lessons", resources: "Trusted resources",
    section: "Build your foundations with confidence", sub: "Structured paths that take you from core concepts to safe hands-on learning.",
    cards: [["Networking Fundamentals","Understand TCP/IP, IP addressing, and network components."],["Introduction to Cybersecurity","Explore core concepts and security principles."],["Linux for Beginners","Learn command-line basics and system fundamentals."]],
    footer: "Learning is a journey. Take your first step today.", login: "Sign in", signup: "Create account", email: "Email address", password: "Password",
    submitLogin: "Sign in", submitSignup: "Create account", switchSignup: "New here? Create an account", switchLogin: "Already registered? Sign in",
    close: "Close", logout: "Sign out", welcome: "Welcome", authReady: "You are signed in.",
    authError: "Could not complete the request. Check your details and try again.", configError: "Supabase is not configured yet. Add the Supabase keys in Vercel.",
    confirm: "Account created. If email confirmation is enabled, check your inbox."
  }
};

export default function Home() {
  const router = useRouter();
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [showAuth, setShowAuth] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");\n  const [showPassword, setShowPassword] = useState(false);\n  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const t = copy[lang];
  const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUserEmail(session?.user?.email ?? null));
    return () => listener.subscription.unsubscribe();
  }, [supabaseConfigured]);

  async function handleAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!supabaseConfigured) { setMessage(t.configError); return; }
    setBusy(true);
    const supabase = createClient();
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName.trim() } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) { setMessage(result.error.message || t.authError); return; }
    if (mode === "signup" && !result.data.session) setMessage(t.confirm);
    else { setMessage(t.authReady); setShowAuth(false); router.push("/dashboard"); }
  }

  async function handleGoogleLogin() {
    if (!supabaseConfigured) { setMessage(t.configError); return; }
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/dashboard" }
    });
    if (error) { setMessage(error.message || t.authError); setBusy(false); }
  }

  async function handleLogout() {
    if (!supabaseConfigured) return;
    await createClient().auth.signOut();
    setUserEmail(null);
  }

  return <main className={lang === "ar" ? "site rtl" : "site ltr"}>
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></a><nav><a href="#">{t.nav[0]}</a><a href="/courses">{t.nav[1]}</a><a href="/resources">{t.nav[2]}</a><a href="#about">{t.nav[3]}</a></nav><div className="actions"><button className="lang" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{lang === "ar" ? "EN" : "عربي"}</button>{userEmail ? <><a className="profile-icon-link" href="/profile" aria-label="الملف الشخصي" title="الملف الشخصي"><span className="profile-icon-glyph">♙</span></a><a className="login" href="/dashboard">لوحة التحكم</a><button className="login" onClick={handleLogout}>{t.logout}</button></> : <button className="login" onClick={() => {setMode("login");setMessage("");setShowAuth(true);}}>{t.login}</button>}</div></header>
    <section className="hero"><div className="hero-glow" /><div className="hero-copy"><div className="eyebrow"><span />{t.eyebrow}</div><h1>{t.title}<br/><span>{t.accent}</span></h1><p>{t.desc}</p><div className="hero-buttons"><a className="primary" href="#paths">{t.start}<b>↗</b></a><a className="secondary" href="#about">{t.explore}</a></div><div className="stats"><div><strong>03</strong><small>{t.paths}</small></div><i/><div><strong>∞</strong><small>{t.lessons}</small></div><i/><div><strong>24/7</strong><small>{t.resources}</small></div></div></div><div className="visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="core"><div className="core-icon">⌘</div><strong>CYBERPATH</strong><small>YOUR NEXT STEP STARTS HERE</small></div><div className="float-tag tag-a">01 / LEARN</div><div className="float-tag tag-b">02 / PRACTICE</div><div className="float-tag tag-c">03 / GROW</div></div></section>
    <section className="paths" id="paths"><div className="section-head"><div><div className="eyebrow"><span/>LEARNING JOURNEY</div><h2>{t.section}</h2><p>{t.sub}</p></div><span className="section-number">01 — 03</span></div><div className="cards">{t.cards.map((card,i)=><article className="path-card" key={card[0]}><div className="card-top"><span>0{i+1}</span><span className="card-icon">{["⌘","◈","$_"][i]}</span></div><h3>{card[0]}</h3><p>{card[1]}</p><button className="card-link" onClick={() => { if (userEmail) { router.push("/courses"); } else { setMode("login"); setMessage(""); setShowAuth(true); } }}>ابدأ التعلم <span>↗</span></button></article>)}</div></section>
    <section className="about" id="about"><span className="about-mark">C.</span><div><div className="eyebrow"><span/>ABOUT CYBERPATH</div><h2>Learn with direction.<br/><em>Grow with purpose.</em></h2></div><p>{t.footer}</p></section>
    <footer><a className="brand" href="#"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span></span></a><small>© 2026 CyberPath. Built for curious minds.</small><small>VERSION 2.0 · FOUNDATION</small></footer>
    {showAuth && <div className="modal-backdrop" onMouseDown={(e) => {if(e.target === e.currentTarget)setShowAuth(false);}}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" onClick={() => setShowAuth(false)} aria-label={t.close}>×</button><div className="eyebrow"><span/>CYBERPATH ACCOUNT</div><h2 id="auth-title">{mode === "login" ? t.login : t.signup}</h2><p className="auth-intro">{t.welcome} — CyberPath</p><form onSubmit={handleAuth}>{mode === "signup" && <label>الاسم<input type="text" value={displayName} onChange={e=>setDisplayName(e.target.value)} autoComplete="name" maxLength={80} required /></label>}<label>{t.email}<input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email" required /></label><label>{t.password}<div className="password-field"><input type={showPassword ? "text" : "password"} value={password} onChange={(e)=>setPassword(e.target.value)} minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} required /><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>{showPassword ? "إخفاء" : "إظهار"}</button></div></label><button className="primary auth-submit" disabled={busy}>{busy ? "..." : mode === "login" ? t.submitLogin : t.submitSignup}</button></form><button type="button" className="google-auth-button" disabled={busy} onClick={handleGoogleLogin}>متابعة باستخدام Google</button>{message && <p className="auth-message" role="status">{message}</p>}<button className="auth-switch" onClick={()=>{setMode(mode === "login" ? "signup" : "login");setMessage("");setShowPassword(false);}}>{mode === "login" ? t.switchSignup : t.switchLogin}</button></section></div>}
  </main>;
}
