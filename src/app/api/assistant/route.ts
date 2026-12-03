import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {createServerClient} from "@supabase/ssr";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const key=process.env.OPENAI_API_KEY;
 if(!key)return NextResponse.json({error:"مساعد الذكاء الاصطناعي يحتاج إعداد مفتاح الخدمة من مسؤول المنصة."},{status:503});
 const rawUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const anonKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!rawUrl||!anonKey)return NextResponse.json({error:"إعدادات تسجيل الدخول غير مكتملة."},{status:503});
 const cookieStore=await cookies();
 const supabase=createServerClient(new URL(rawUrl.trim()).origin,anonKey.trim(),{cookies:{getAll(){return cookieStore.getAll();},setAll(values){try{values.forEach(({name,value,options})=>cookieStore.set(name,value,options));}catch{}}}});
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)return NextResponse.json({error:"سجّل الدخول لاستخدام مساعد التعلم."},{status:401});
 let body:{question?:string};
 try{body=await request.json();}catch{return NextResponse.json({error:"الطلب غير صالح."},{status:400});}
 const question=String(body.question??"").trim();
 if(question.length<2||question.length>800)return NextResponse.json({error:"اكتب سؤالًا بين حرفين و800 حرف."},{status:400});
 try{
  const response=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${key}`},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4o-mini",temperature:0.3,max_tokens:650,messages:[
   {role:"system",content:"أنت مساعد تعليمي لمنصة CyberPath للطلاب المبتدئين. أجب بالعربية الواضحة مع إبقاء المصطلحات التقنية بالإنجليزية عند الحاجة. اشرح المفاهيم التعليمية والشبكات والأمن السيبراني والدفاع الرقمي. التزم بالتوعية والحماية والمختبرات المعزولة المصرح بها فقط. ارفض بإيجاز أي طلب لاختراق أنظمة أو سرقة بيانات أو تجاوز صلاحيات أو إخفاء نشاط ضار أو تنفيذ هجوم واقعي، ووجّه إلى بديل دفاعي آمن. لا تطلب كلمات مرور أو مفاتيح أو بيانات شخصية. لا تدّعِ تنفيذ أوامر أو فحص أنظمة."},
   {role:"user",content:question}
  ]})});
  const data=await response.json();
  if(!response.ok)return NextResponse.json({error:"تعذر الحصول على إجابة الآن. حاول لاحقًا."},{status:502});
  const answer=data.choices?.[0]?.message?.content;
  if(typeof answer!=="string"||!answer.trim())return NextResponse.json({error:"لم تصل إجابة صالحة."},{status:502});
  return NextResponse.json({answer:answer.trim()});
 }catch{return NextResponse.json({error:"حدث خطأ في الاتصال بمساعد التعلم."},{status:502});}
}
