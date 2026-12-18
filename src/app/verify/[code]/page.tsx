"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
type Result={certificate_code:string;issued_at:string;path_title:string};
export default function VerifyCertificatePage(){
 const {code}=useParams<{code:string}>();const [result,setResult]=useState<Result|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{const {data,error:e}=await createClient().rpc("cp_verify_certificate",{p_code:code});if(!live)return;if(e)setError("Unable to verify right now. Check that the database migration has been applied.");else setResult((data?.[0]??null) as Result|null);setLoading(false);})();return()=>{live=false;}},[code]);
 return <main className="feature-page" dir="rtl"><header className="feature-top"><Link href="/" className="feature-brand">C <span>CyberPath</span></Link><Link href="/login" className="feature-back">Sign in</Link></header><section className="feature-panel certificate-verify"><span className="dashboard-kicker">CERTIFICATE VERIFICATION</span><h1>Certificate Verification</h1>{loading?<p>Verifying certificate code...</p>:error?<p role="alert">{error}</p>:result?<><h2>Valid Certificate <span aria-label="verified">✓</span></h2><p>Path: {result.path_title}</p><p>Issue date: {new Date(result.issued_at).toLocaleDateString("ar-EG")}</p><p>Certificate code: <strong dir="ltr">{result.certificate_code}</strong></p></>:<p>No certificate was found with this code.</p>}<Link className="dashboard-action" href="/">العودة إلى CyberPath</Link></section></main>;
}
