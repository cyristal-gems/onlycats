import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import App from '../App'
import data from '../data.json'
const {cats,ads}=data
type Props={params:Promise<{path?:string[]}>}
const pages:Record<string,string>={'':'OnlyCats','feed':'Feed',explore:'Meet The Members',stories:'Cat Tales',clips:'Clips',live:'Clips',calendar:'Club Calendar',privacy:'Privacy Policy',terms:'Terms of Use',guidelines:'Community Guidelines',signup:'Apply For Membership',signin:'Sign In',notifications:'Notifications',settings:'Settings',admin:'Moderation',recover:'Account Recovery',reset:'Reset Password',saved:'Saved Posts',dashboard:'Creator Studio',subscriptions:'Cat Clubs',messages:'MeowMail',playroom:'Fan Groups',ads:'Sponsors',cat:'Profile'}
const find=(name='')=>cats.find(c=>c.name.toLowerCase()===name.toLowerCase())
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {path=[]}=await params
 const [key='',arg,sub]=path
 const cat=key==='cat'?find(arg):undefined
 const title=(cat?.name||(arg==='clubs'?'Fan Groups':arg==='squads'?'Squads':pages[key]))||'OnlyCats'
 const display=title==='OnlyCats'?'OnlyCats · A little mischief. A lot of whiskers.':title+' | OnlyCats'
 const description=cat?.bio||'Meet 26 cats in six squads. Watch short films, explore photo diaries and choose how the next adventure ends.'
 const images=[cat?'/founders/'+cat.name+'.webp':'/join.webp']
 const indexable=['','explore','stories','clips','calendar','privacy','terms','guidelines','cat'].includes(key)&&!sub
 return {title:display,description,robots:{index:indexable,follow:indexable},alternates:indexable?{canonical:cat?'/cat/'+cat.name:'/'+path.join('/')}:undefined,
 openGraph:{title:display,description,images,siteName:'OnlyCats',type:'website'},twitter:{card:'summary_large_image',title:display,description,images}}
}
export default async function Page({params}:Props){
 const {path=[]}=await params
 const [key='',arg,sub]=path
 if(!Object.hasOwn(pages,key)||key==='cat'&&(!find(arg)||path.length>3||sub&&!['members','photos'].includes(sub.toLowerCase()))||key==='ads'&&!ads.some(a=>a[0].toLowerCase().replace('+','plus')===arg?.replace(/%20/gi,' '))||path.length>1&&!['cat','ads','explore','stories','clips','live','playroom'].includes(key))notFound()
 return <App/>
}
