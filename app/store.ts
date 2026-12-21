import {fresh,titles,calendar,earn,type Reward,type State} from './model'
export const applicationEnd=Date.parse('2026-12-31T23:30:00-05:00')
export const connected=process.env.NEXT_PUBLIC_APP_MODE==='connected'
const base=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
export const missing=connected&&(!base||!key)
export async function request(path:string,body?:unknown,token=sessionStorage.token,method=body?'POST':'GET'){
const response=await fetch(base+path,{method,headers:{apikey:key!,Authorization:'Bearer '+(token||key),'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:body?JSON.stringify(body):undefined,cache:'no-store'})
if(!response.ok)throw Error('Request failed. Check your account and try again.')
return JSON.parse(await response.text()||'null')}
export async function read():Promise<State>{
if(!connected)return JSON.parse(localStorage[stateKey()]||'null')||fresh()
if(!sessionStorage.token)return fresh()
const row=(await request('/rest/v1/preferences?select=data'))[0]
const rewards:{created_at:string,amount:number,kind:Reward,period:number,answer:number}[]=await request('/rest/v1/cat_rewards?select=*&order=created_at.desc')
const wallet=await request('/rest/v1/wallets?select=balance')
const items:{item:string,paid:number}[]=await request('/rest/v1/ledger?select=item,paid')
return {...fresh(),flags:row?.data?.flags||{},votes:Object.fromEntries(rewards.map(x=>[x.kind+'-'+x.period,String(x.answer)])),name:row?.data?.name||'',balance:wallet[0]?.balance??10,tiers:Object.fromEntries(items.map(x=>[x.item,x.paid])),ledger:[...rewards.map(x=>titles[x.kind]+' +'+x.amount+' · '+x.created_at.slice(0,10)),...items.map(x=>x.item+' −'+x.paid)]}}
export async function write(s:State){
if(!connected){localStorage[stateKey()]=JSON.stringify(s);return}
if(!sessionStorage.token)throw Error('Sign in first')
await request('/rest/v1/preferences',{owner:sessionStorage.uid,data:{flags:s.flags,name:s.name}})}
export async function media(id:string,value?:string):Promise<string>{
return new Promise((resolve,reject)=>{const db=indexedDB.open('onlycats',1)
db.onupgradeneeded=()=>db.result.createObjectStore('photos')
db.onerror=()=>reject(db.error)
db.onsuccess=()=>{const tx=db.result.transaction('photos','readwrite'),store=tx.objectStore('photos')
const op=value===undefined?store.get(id):value?store.put(value,id):store.delete(id)
tx.oncomplete=()=>{db.result.close();resolve(op.result as string)}
tx.onabort=()=>reject(tx.error)}})}
export async function spend(key:string,n:number){
await request('/rest/v1/rpc/spend',{product:key,tier:n%10===0?n/10:0,nonce:crypto.randomUUID()})
return read()}
export function stateKey(){return sessionStorage.ocUser?'onlycats:'+sessionStorage.ocUser:'onlycats'}
export async function localAccount(handle:string,password:string,signup:boolean){
 const id=handle.toLowerCase(),key='oc.account.'+id
 if(!/^[a-z0-9_]{3,24}$/.test(id)||password.length<8)throw Error('Choose a valid username and at least eight password characters.')
 const prior=JSON.parse(localStorage[key]||'null')
 if(signup&&prior)throw Error('That username is already taken.')
 if(!signup&&!prior)throw Error('Check your username and password.')
 const salt=prior?.salt||crypto.randomUUID()
 const enc=new TextEncoder()
 const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:enc.encode(salt)},material,256)
 const digest=Array.from(new Uint8Array(bits)).join('-')
 if(signup){
 if(localStorage[key])throw Error('That username is already taken.')
 if(Date.now()>=applicationEnd||localStorage.ocApplicationsPaused==='yes')throw Error('Applications are closed.')
 localStorage['onlycats:'+id]=JSON.stringify({...fresh(),name:handle})
 localStorage[key]=JSON.stringify({salt,digest,status:'pending'})
 return
 }else if(prior.digest!==digest)throw Error('Check your username and password.')
 if(prior.status==='pending')throw Error('Your membership is awaiting approval.')
 if(prior.status==='declined')throw Error('Your application was declined.')
 sessionStorage.ocUser=id
}

export async function reward(kind:Reward,answer:number,time:number){
 const c=calendar(time)
 if(connected){
  await request('/rest/v1/rpc/earn_cat_reward',{activity:kind,cycle:kind==='loaf'?c.week:c.date,choice:answer})
  return read()
 }
 const run=async()=>{
  const current=await read(),next=earn(current,kind,answer,time)
  if(current!==next)await write(next)
  return next
 }
 return navigator.locks?navigator.locks.request('onlycats',run):run()
}
