'use client'
import {useEffect} from 'react'

export default function Intro({finish}:{finish:()=>void}) {
 useEffect(()=>{
  const timer=setTimeout(finish,4000)
  return ()=>clearTimeout(timer)
 },[finish])
 return <div className="pawStage" role="status" aria-label="OnlyCats">
  <div className="pawMark" aria-hidden="true">Only<em>Cats</em></div>
  {[0,1,2,3].map(i=><div key={i} className={'reach reach'+i} aria-hidden="true">
   <img src={'/paws/'+i+'.webp'} alt="" loading="eager" fetchPriority="high" draggable={false}/>
  </div>)}
 </div>
}
