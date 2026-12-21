import {createHash,timingSafeEqual} from 'node:crypto'

export async function POST(req:Request){
 const {NEXT_PUBLIC_APP_MODE:mode,APPLICATION_WEBHOOK_SECRET:key,RESEND_API_KEY:api,MAIL_FROM:from,REVIEW_EMAIL:review,SITE_URL:site}=process.env
 const done=(status:number)=>new Response(null,{status,headers:{'cache-control':'no-store'}})
 if(mode!=='connected'||!key||key.length<32||!api||!from||!review||!site||!/^https:\/\/[a-z0-9.-]+$/i.test(site))return done(503)
 const expected=Buffer.from('Bearer '+key),got=Buffer.from(req.headers.get('authorization')||'')
 if(got.length!==expected.length||!timingSafeEqual(got,expected))return done(401)
 const event=await req.json().catch(()=>null)
 if(event?.schema!=='public'||event.table!=='applications'||!event.record)return done(400)
 const {email,status,applied_at}=event.record
 const pending=event.type==='INSERT'&&status==='pending'
 const approved=event.type==='UPDATE'&&event.old_record?.status==='pending'&&status==='approved'
 if(!pending&&!approved)return done(204)
 if(typeof email!=='string'||email.length>254||!/^[-a-z0-9._+%]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)||typeof applied_at!=='string'||!Number.isFinite(Date.parse(applied_at)))return done(400)
 const requestKey=createHash('sha256').update([site,email,applied_at,status].join('|')).digest('hex')
 try{
 const delivery=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
 headers:{Authorization:'Bearer '+api,'Content-Type':'application/json','Idempotency-Key':requestKey},
 body:JSON.stringify({from,to:[pending?review:email],subject:pending?'OnlyCats membership review requested':'Your OnlyCats membership is approved',
 text:pending?'A new application is waiting. Sign in as a moderator to review it at '+site+'/admin':'Welcome to OnlyCats! Visit '+site+'/signup and choose “Already approved? Complete registration”. Use this email address and confirm your email to finish joining.'})})
 return done(delivery.ok?204:502)
 }catch{return done(502)}
}
