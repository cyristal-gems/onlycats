export default function robots(){
 return {rules:{userAgent:'*',disallow:process.env.VERCEL_ENV==='preview'?['/']:['/admin','/api/','/settings','/dashboard','/messages','/reset']},sitemap:(process.env.SITE_URL||'https://forcatsonly.vercel.app')+'/sitemap.xml'}
}
