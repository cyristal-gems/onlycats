import data from './data.json'
const {cats}=data
export default function sitemap(){
 const site=process.env.SITE_URL||'https://forcatsonly.vercel.app'
 return ['','explore','explore/clubs','explore/squads','calendar','stories','clips','privacy','terms','guidelines',...cats.map(c=>'cat/'+c.name)].map(path=>({url:site+'/'+path}))
}
