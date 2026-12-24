import './style.css'
export const metadata={metadataBase:new URL(process.env.SITE_URL||'https://forcatsonly.vercel.app'),title:'OnlyCats',icons:{icon:[{url:'/icon.svg',type:'image/svg+xml',sizes:'any'},{url:'/favicon-32.png',type:'image/png',sizes:'32x32'}],apple:'/192.png'},description:'A little mischief. A lot of whiskers.',manifest:'/manifest.webmanifest'}
export const viewport={colorScheme:'dark',themeColor:'#0d101b',width:'device-width',initialScale:1}
export default function Layout({children}:{children:React.ReactNode}){
return <html lang="en" data-theme="Dark"><body>{children}<OnlyCatsUpdates /></body></html>}

import OnlyCatsUpdates from "./OnlyCatsUpdates";
