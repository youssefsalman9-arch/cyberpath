"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    const supabase = createClient();
    if (mode === "signin") {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) setError("Unable to sign in. Check your email and password, then try again.");
      else router.replace("/dashboard");
    } else {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(), password,
        options: { data: { display_name: displayName.trim() }, emailRedirectTo: window.location.origin + "/auth/callback" }
      });
      if (authError) setError("Unable to create your account. Check your details and try again.");
      else if (data.session) router.replace("/dashboard");
      else setMessage("Your account has been created. Check your email to confirm it, then sign in.");
    }
    setBusy(false);
  }

  async function googleSignIn() {
    setBusy(true); setError("");
    const { error: authError } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" }
    });
    if (authError) { setError("Google sign-in is not enabled in Supabase yet."); setBusy(false); }
  }

  return (
    <main className="login-page" dir="ltr">
      <section className="login-card">
        <Link href="/" className="login-brand"><span className="brand-mark">C</span><span>Cyber<span className="brand-light">Path</span><small>LEARN · PRACTICE · GROW</small></span></Link>
        <span className="dashboard-kicker">CYBERPATH 2.0</span>
        <h1>{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="login-intro">Sign in to continue your learning paths and save your progress.</p>
        <form className="login-form" onSubmit={submit}>
          {mode === "signup" && <label>Display name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} required maxLength={80} autoComplete="name" /></label>}
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" dir="ltr" /></label>
          <label>Password<span className="password-field"><input type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} autoComplete={mode==="signin"?"current-password":"new-password"} dir="ltr"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Hide":"Show"}</button></span></label>
          <button className="feature-action-button" disabled={busy}>{busy?"Please wait...":mode==="signin"?"Sign in":"Create account"}</button>
        </form>
        {error&&<p className="login-error" role="alert">{error}</p>}
        {message&&<p className="login-message" role="status">{message}</p>}
        <button className="login-google" type="button" onClick={googleSignIn} disabled={busy}>Continue with Google</button>
        <button className="login-switch" type="button" onClick={()=>{setMode(v=>v==="signin"?"signup":"signin");setError("");setMessage("");}}>{mode==="signin"?"Don't have an account? Sign up":"Already have an account? Sign in"}</button>
        <Link href="/" className="login-guest">Continue as a guest</Link>
      </section>
    </main>
  );
}
