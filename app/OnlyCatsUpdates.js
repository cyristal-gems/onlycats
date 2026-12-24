'use client'
import { useEffect } from 'react'

export default function OnlyCatsUpdates() {
  useEffect(installOnlyCats, [])
  return null
}

const copy=[
 ['Boxify','Pick your floor plan','Choose a snug studio or a two-box duplex with a connecting tunnel. Fold down one flap for a porch overlooking the kitchen.'],
 ['Tuna+','The tasting menu','Start with flakes in spring water, then try the pâté. Every delivery includes a tiny scorecard for recording the time it took your human to open the tin.'],
 ['YarnHub','Meet your match','Browse slow woolly wiggles or fast cotton zigzags. Your human operates the wand and puts the yarn away after playtime.'],
 ['Catnip Express','From the herb garden','Pick a little pouch of dried leaves or a refillable felt mouse. The resealable pouch keeps the next round of rolling under wraps.'],
 ['Meowazon','Choose your box','Select a snug fit for curling up or extra room for a dramatic stretch. Your human can keep whatever arrives inside.'],
 ['Scratchify','Give the sofa a night off','Choose a tall sisal post for a full stretch or a low cardboard ramp for a quick manicure. Flip the insert for a fresh surface.'],
 ['RedDot Pro','Tonight’s chase','Start with a slow lap along the skirting board. Finish on a toy you can actually pounce on, then parade your catch through the living room.'],
 ['Napflix','Now showing','Watch Rain on the Windowsill or settle in for six hours of The Radiator. Sleep through an episode and the next one starts just as quietly.'],
 ['LoafAcademy','Your first lesson','Tuck the front paws, wrap the tail and hold still while the judge checks for stray toes. Graduate with a portrait for the fridge.'],
 ['PawVPN','Private browsing for curious cats','Choose a virtual windowsill in Paris, Tokyo or the spare bedroom. For maximum secrecy, remember to close the tab marked “How to open a fridge.”']
]

const lines = {
  "TofuToast": [
    "Four pancakes. Two of us.",
    "I did the math twice.",
    "Three for me. One for you."
  ],
  "AgentWhiskers": [
    "One blueberry. No bush.",
    "I questioned the berry.",
    "The bird knows something."
  ],
  "Intro": [
    "We both saw the yarn.",
    "We both called dibs.",
    "We both forgot the brakes."
  ],
  "LunaLookout": [
    "I blinked at a firefly.",
    "It blinked back.",
    "I think we’re friends now."
  ],
  "MintMochi": [
    "A flower just flew past me.",
    "Wait. Flowers have feet?",
    "Oh, hello, little butterfly."
  ],
  "BobaBounce": [
    "I had the yarn cornered.",
    "Then I found the loose end.",
    "Now the whole room’s in play."
  ],
  "MapleCrumb": [
    "They asked me to judge the loaf.",
    "Good crust. Excellent shape.",
    "Still no paws. Nine out of ten."
  ]
}
function mobileClips() {
  const css=document.createElement('style')
  css.textContent=`
    .shortFrame .shortPlay,.shortFrame .ocOpenClip{display:none!important}
    .shortFrame video{touch-action:manipulation}
    .shortFrame.ocFrames video,.shortFrame.ocFrames .shortSubtitle:not(.ocCaptions){display:none!important}
    .shortFrame canvas.ocFilm{grid-area:1/1;width:100%;height:100%;min-height:0;object-fit:contain;background:#09090b;cursor:pointer;touch-action:manipulation}
    .shortFrame button.ocStart{position:absolute;z-index:5;left:50%;transform:translate(-50%,-50%);min-height:48px;padding:12px 20px;border-radius:28px;background:#17141ef5;color:white;border:1px solid #fffa}
    .shortFrame button.ocStart[hidden]{display:none!important}
  `
  document.head.append(css)
  const report=statusPanel()
  let active,stop,raf
  function activate(card){
    if(active===card)return
    stop?.()
    stop=null
    active=card
    if(!card)return
    const v=card.querySelector('video')
    const original=v.getAttribute('src')
    const name=original?.split('/').pop().split('.')[0]
    if(!Object.hasOwn(lines,name))return
    const base='/oc-mobile/'+name
    const button=document.createElement('button')
    button.className='ocStart'
    button.type='button'
    button.hidden=true
    card.append(button)
    let dead=false,paused=false,canvas,caption,timer,animation,at=0,last=0,frame=-1,finished=false
    let progress=performance.now(),prev=0
    const images=[]
    function prompt(text){
      const media=canvas||v
      button.style.top=(media.offsetTop+media.offsetHeight/2)+'px'
      button.textContent=text
      button.hidden=false
    }
    function end(){
      if(finished||dead)return
      finished=true
      prompt('↻ Replay')
      v.dispatchEvent(new Event('ended'))
    }
    function load(i){
      if(images[i]||i>=3)return
      const img=images[i]=new Image()
      img.onerror=()=>{if(!dead){images[i]=null;paused=true;prompt('▶ Play')}}
      img.src=base+'-'+(i+1)+'.jpg'
    }
    function render(now){
      if(dead||paused||document.hidden||finished)return
      if(at>=6){end();return}
      const n=Math.floor(at*15),page=Math.floor(n/30)
      load(page)
      const img=images[page]
      if(img?.naturalWidth){
        if(n!==frame){
          if(page>0)images[page-1]=null
          const w=img.naturalWidth/5,h=img.naturalHeight/6
          if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
          canvas.getContext('2d').drawImage(img,n%5*w,Math.floor(n%30/5)*h,w,h,0,0,w,h)
          if(caption.textContent!==lines[name][page])caption.textContent=lines[name][page]
          frame=n
          button.hidden=true
          load(page+1)
          report(name+' · frames · '+at.toFixed(1)+'s')
        }
        if(last)at+=Math.min(100,now-last)/1000
      }
      last=now
      animation=requestAnimationFrame(render)
    }
    function fallback(){
      if(dead||canvas||paused||finished||document.hidden)return
      at=Math.min(v.currentTime||0,5.9)
      clearInterval(timer)
      canvas=document.createElement('canvas')
      canvas.className='ocFilm'
      canvas.tabIndex=0
      canvas.setAttribute('role','button')
      canvas.setAttribute('aria-label','Play or pause '+name)
      canvas.style.background='center / contain no-repeat url("'+v.poster+'") #09090b'
      caption=document.createElement('div')
      caption.className='shortSubtitle ocCaptions'
      caption.textContent=lines[name][Math.floor(at/2)]
      card.classList.add('ocFrames')
      card.append(canvas,caption)
      v.autoplay=false
      v.pause()
      animation=requestAnimationFrame(render)
    }
    function play(){
      if(dead||paused||document.hidden||finished)return
      if(canvas){
        cancelAnimationFrame(animation)
        last=0
        animation=requestAnimationFrame(render)
      }else{
        progress=performance.now()
        v.play().catch(e=>{
          if(dead||paused||canvas)return
          if(e.name==='NotAllowedError'){paused=true;prompt('▶ Play')}
          else if(e.name!=='AbortError')fallback()
        })
      }
    }
    function toggle(e){
      if(![button,canvas,v].includes(e.target))return
      if(e.type==='keydown'&&![' ','Enter'].includes(e.key))return
      e.preventDefault()
      e.stopPropagation()
      if(finished){finished=false;at=0;frame=-1;v.currentTime=0}
      else if(!paused&&button.hidden&&(canvas?frame>=0:!v.paused&&v.currentTime>0)){
        paused=true
        v.pause()
        prompt('▶ Play')
        return
      }
      button.hidden=true
      paused=false
      play()
    }
    function visibility(){if(document.hidden)v.pause();else play()}
    function suppress(){if(canvas||paused)v.pause()}
    function ended(){if(!canvas){finished=true;prompt('↻ Replay')}}
    card.addEventListener('click',toggle,true)
    card.addEventListener('keydown',toggle,true)
    document.addEventListener('visibilitychange',visibility)
    v.addEventListener('error',fallback)
    v.addEventListener('play',suppress)
    v.addEventListener('ended',ended)
    v.defaultMuted=v.muted=v.playsInline=v.autoplay=true
    v.controls=false
    v.preload='auto'
    v.src=base+'.mp4'
    v.load()
    timer=setInterval(()=>{
      if(paused||finished||document.hidden)return
      if(v.currentTime>prev){progress=performance.now();prev=v.currentTime}
      if(performance.now()-progress>2500)fallback()
      else report(name+' · MP4 · '+v.currentTime.toFixed(1)+'s')
    },300)
    play()
    stop=()=>{
      dead=true
      clearInterval(timer)
      cancelAnimationFrame(animation)
      card.removeEventListener('click',toggle,true)
      card.removeEventListener('keydown',toggle,true)
      document.removeEventListener('visibilitychange',visibility)
      v.removeEventListener('error',fallback)
      v.removeEventListener('play',suppress)
      v.removeEventListener('ended',ended)
      v.autoplay=false
      v.pause()
      v.preload='none'
      v.src=original
      button.remove()
      canvas?.remove()
      caption?.remove()
      card.classList.remove('ocFrames')
    }
  }
  function measure(){
    raf=0
    let best=null,score=.35
    for(const card of document.querySelectorAll('.reelStack .shortFrame')){
      const r=card.getBoundingClientRect(),s=card.closest('.reelStack').getBoundingClientRect()
      if(!r.height||!r.width||r.right<=0||r.left>=innerWidth)continue
      const ratio=(Math.min(r.bottom,s.bottom,innerHeight)-Math.max(0,r.top,s.top))/Math.min(innerHeight,r.height)
      if(ratio>score){score=ratio;best=card}
    }
    activate(best)
  }
  function scan(){if(!raf)raf=requestAnimationFrame(measure)}
  document.addEventListener('scroll',scan,true)
  window.addEventListener('resize',scan)
  window.addEventListener('pageshow',scan)
  scan()
  return {scan,dispose(){
    document.removeEventListener('scroll',scan,true)
    window.removeEventListener('resize',scan)
    window.removeEventListener('pageshow',scan)
    cancelAnimationFrame(raf)
    activate(null)
    css.remove()
    report(null)
  }}
}
function statusPanel() {
  if (!new URLSearchParams(location.search).has('clipdebug')) return () => {}
  const panel = document.createElement('output')
  panel.style.cssText = 'position:fixed;bottom:12vh;left:5%;width:90%;z-index:2147483647;background:#111;color:white;font:14px/1.5 monospace;padding:8px;pointer-events:none;overflow-wrap:anywhere'
  document.body.append(panel)
  return (message) => {
    if (message === null) panel.remove()
    else panel.textContent = 'V7 · '+message
  }
}
function sponsorShowcase(catalog) {
  const campaigns = [
    ['#f9c38a','Your kingdom, delivered flat.','Studio','One snug room with a chin rest cut to whisker height.','Duplex','Two floors, a secret passage and a guest room for your tail.'],
    ['#ffb8a6','The sound of a tin opening, on demand.','Flakes','A delicate first course for the cat who licks the gravy first.','Pâté','A smooth little dome with just enough wobble to warrant a second sniff.'],
    ['#e2bfff','One more pounce before bed.','Slow wiggle','A gentle woolly trail for the patient ambush artist.','Zigzag','Quick cotton turns for paws that like a challenge.'],
    ['#acf0c2','A tiny garden in every paw.','Leaf pouch','A pinch on the scratcher turns a sleepy afternoon into a rolling festival.','Felt mouse','A soft little sidekick stuffed with fragrant leaves and ready for a bunny kick.'],
    ['#ffd284','The box is the best part.','Snug fit','Fits one curled cat, two folded ears and absolutely no visitors.','Stretch fit','Enough room for the long diagonal nap, with a flap for each paw.'],
    ['#a8e5dc','Put those claws to work.','Sisal tower','Reach high, stretch your shoulders and leave a signature at the top.','Low ramp','Dig in from floor level with a satisfying cardboard crunch.'],
    ['#ffaaa8','The little red dot has a new trick.','Slow stalk','Follow the skirting board, then land on a plush mouse for a real catch.','Sprint','A quick dash across the rug ends with a victory pounce on a kicker toy.'],
    ['#c4c4ff','Fell asleep again? Perfect.','Rain','Tonight’s feature is 90 minutes of raindrops racing down the kitchen window.','Radiator','Six hours of comforting hum with one dramatic click at intermission.'],
    ['#f6ce95','Get a degree in sitting still.','Beginner','Tuck one paw, then the other. A visible tail earns partial credit.','Honors','Hide every toe and hold your pose through an entire doorbell ring.'],
    ['#a8dafa','Where will your whiskers take you?','Paris','Your virtual window overlooks a bakery. The pigeons suspect nothing.','Tokyo','Watch the last train glide past from a warm, imaginary windowsill.']
  ]
  const css=document.createElement('style')
  css.textContent=`
    .ocShow .ocBack{background:transparent;color:var(--accent);font:600 14px system-ui;border:0;min-height:44px;cursor:pointer}
    .sponsorBar>a[role=button]{cursor:pointer;min-width:0}
    .sponsorBar>a[role=button]:focus-visible,.ocShow button:focus-visible{outline:3px solid #ffd790;outline-offset:2px}
    dialog.ocShow{box-sizing:border-box;width:min(540px,94vw);max-width:94vw;max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:0;margin:auto;background:#1c1921;color:#fff8ed;border:1px solid #ffffff35;border-radius:24px;text-align:left;box-shadow:0 24px 90px #0009}
    .ocShow::backdrop{background:#090810d9;backdrop-filter:blur(6px)}
    .ocShow .ocTop{display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#1c1921;padding:9px 16px 9px 22px;z-index:1;color:var(--accent);font:700 12px/1.4 system-ui;letter-spacing:.09em}
    .ocShow img{width:100%;height:auto;display:block;border-radius:0;aspect-ratio:615/242;object-fit:cover}
    .ocShow .ocText{padding:20px 24px 26px}
    .ocShow h2{margin:6px 0 12px;font:600 clamp(25px,6vw,34px)/1.08 var(--display,Georgia);color:#fff8ed}
    .ocShow p{font:16px/1.48 system-ui;color:#e9dfdb;margin:0 0 18px}
    .ocShow strong{color:var(--accent);font:700 16px/1.5 system-ui}
    .ocShow .ocChoices{display:flex;gap:9px;margin:10px 0}
    .ocShow .ocChoices button{min-height:46px;flex:1;border-radius:14px;background:transparent;border:1px solid var(--accent);color:var(--accent);font:650 15px system-ui;padding:8px}
    .ocShow button[aria-pressed=true]{background:var(--accent);color:#17131a}
    .ocShow .ocResult{display:block;border-radius:14px;background:#ffffff0c;padding:15px;font:15px/1.5 system-ui;color:#fff8ed}
  `
  document.head.append(css)
  function el(tag,text,cls){
    const node=document.createElement(tag)
    if(text)node.textContent=text
    if(cls)node.className=cls
    return node
  }
  const extra=new Map()
  let dialog, trigger, priorOverflow
  function show(index,link){
    if(dialog || !catalog[index])return
    const [brand,title,desc]=catalog[index]
    const [accent,headline,left,a,right,b]=campaigns[index]
    const box=dialog=el('dialog',null,'ocShow')
    trigger=link
    box.style.setProperty('--accent',accent)
    box.setAttribute('aria-labelledby','ocAdHeadline')
    const top=el('div',null,'ocTop')
    const x=el('button','← Back','ocBack')
    x.type='button'
    x.setAttribute('aria-label','Close expanded ad')
    x.onclick=()=>box.close()
    top.append(el('span','SPONSORED  /  '+brand),x)
    const img=el('img')
    img.alt=brand+' campaign'
    img.src='/sponsors/'+index+'.webp'
    img.onerror=()=>img.remove()
    const body=el('div',null,'ocText')
    const h=el('h2',headline)
    h.id='ocAdHeadline'
    const options=el('div',null,'ocChoices')
    const result=el('div',a,'ocResult')
    result.setAttribute('aria-live','polite')
    ;[left,right].forEach((name,i)=>{
      const button=el('button',name)
      button.type='button'
      button.setAttribute('aria-pressed',String(!i))
      button.onclick=()=>{
        for(const child of options.children)child.setAttribute('aria-pressed',String(child===button))
        result.textContent=i?b:a
      }
      options.append(button)
    })
    body.append(h,el('p',desc),el('strong',title),options,result)
    box.append(top,img,body)
    box.onclick=e=>{
      if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}}
    box.onclose=finish
    document.body.append(box)
    priorOverflow=document.documentElement.style.overflow
    box.showModal()
    document.documentElement.style.overflow='hidden'
    box.scrollTop=0
  }
  function finish(){
    if(!dialog)return
    dialog.onclose=null
    dialog.remove()
    dialog=null
    document.documentElement.style.overflow=priorOverflow
    if(trigger?.isConnected)trigger.focus({preventScroll:true})
  }
  function indexOf(link){
    const name=link.querySelector('strong')?.textContent.trim()
    return catalog.findIndex(row=>row[0]===name)
  }
  function handle(event){
    const link=event.target.closest?.('.sponsorBar > a')
    if(!link)return
    if(event.type==='keydown' && (!link || !['Enter',' '].includes(event.key)))return
    event.preventDefault()
    event.stopImmediatePropagation()
    show(indexOf(link),link)
  }
  function make(slot,index){
    const bar=el('div',null,'sponsorBar')
    bar.dataset.ocSlot=slot
    const link=el('a')
    const image=el('img',null,'sponsorPhoto')
    image.src='/sponsors/'+index+'.webp'
    image.alt=''
    image.loading='lazy'
    const label=el('span')
    label.append(el('small','Sponsored'),el('strong',catalog[index][0]))
    link.append(image,label,el('span',campaigns[index][1]))
    bar.append(link)
    return bar
  }
  function refresh(){
    const stream=document.querySelector('.homeStream')
    const on=stream && document.querySelector('[aria-label="Home feed"] [aria-pressed="true"]')?.textContent.trim()==='For You'
    const posts=on?[...stream.querySelectorAll(':scope > .streamPost')]:[]
    const primary=stream?.querySelector(':scope > .sponsorBar:not([data-oc-slot]) a')
    const used=new Set(primary?[indexOf(primary)]:[])
    for(const [slot,position,preferred] of [['first',1,1],['middle',6,3],['last',12,6]]){
      const post=posts[position-1]
      let bar=extra.get(slot)
      if(!post || (slot==='first' && primary)){
        bar?.remove()
        extra.delete(slot)
        continue
      }
      let index=preferred
      while(used.has(index))index=(index+1)%catalog.length
      used.add(index)
      if(!bar || indexOf(bar.querySelector('a'))!==index){
        bar?.remove()
        bar=make(slot,index)
        extra.set(slot,bar)
      }
      if(post.nextElementSibling!==bar)post.after(bar)
    }
    for(const link of document.querySelectorAll('.sponsorBar > a')){
      if(indexOf(link)<0)continue
      if(link.hasAttribute('href'))link.removeAttribute('href')
      if(link.getAttribute('role')!=='button'){
        link.setAttribute('role','button')
        link.setAttribute('aria-haspopup','dialog')
        link.tabIndex=0
      }
    }
  }
  const observer=new MutationObserver(refresh)
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed','href']})
  for(const type of ['click','keydown'])window.addEventListener(type,handle,true)
  window.addEventListener('popstate',finish)
  refresh()
  return ()=>{
    observer.disconnect()
    for(const type of ['click','keydown'])window.removeEventListener(type,handle,true)
    window.removeEventListener('popstate',finish)
    finish()
    for(const bar of extra.values())bar.remove()
    css.remove()
  }
}
function installOnlyCats() {
  const removeShowcase = sponsorShowcase(copy)
  const mobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/.test(navigator.userAgent) ? mobileClips() : null
  let previous = location.pathname
  let fromSite = false
  let activeAd
  function refresh() {
    if (previous !== location.pathname) {
      fromSite = !previous.startsWith('/ads/')
      previous = location.pathname
    }
    mobile?.scan()
    const ad = location.pathname.startsWith('/ads/') ?
      [...document.querySelectorAll('.card')].find(c=>c.querySelector('small')?.textContent.trim() === 'Sponsored' && c.querySelector('.quote')) : null
    const brand = ad?.querySelector('h1')?.textContent.trim()
    if (activeAd && (activeAd.card !== ad || activeAd.brand !== brand)) {
      activeAd.dispose()
      activeAd = null
    }
    if (!ad || activeAd) return
    const info = copy.find(row=>row[0] === brand)
    const link = [...ad.querySelectorAll('a[href="/"]')].find(a=>/return home|back to onlycats/i.test(a.textContent))
    if (!info || !link) return
    const close = document.createElement('button')
    close.type = 'button'
    close.setAttribute('aria-label','Close ad')
    close.textContent = '← Back'
    close.style.cssText = 'float:right;display:grid;place-items:center;width:86px;height:44px;padding:0;border-radius:12px;font:16px/1 system-ui;background:var(--soft);color:var(--mint);border:1px solid currentColor;cursor:pointer'
    close.onclick = () => {
      if (fromSite && history.length > 1) history.back()
      else location.replace('/')
    }
    const details = document.createElement('section')
    details.style.cssText = 'margin:20px 0;border-top:1px solid var(--line);padding-top:16px'
    const heading = document.createElement('h2')
    heading.style.fontSize = '21px'
    heading.textContent = info[1]
    const paragraph = document.createElement('p')
    paragraph.style.lineHeight = '1.55'
    paragraph.textContent = info[2]
    details.append(heading,paragraph)
    ad.querySelector('.quote').before(details)
    ad.prepend(close)
    const display = link.style.display
    link.style.display = 'none'
    activeAd = {brand,card:ad,dispose(){
      link.style.display = display
      close.remove()
      details.remove()
    }}
  }
  const changes = new MutationObserver(refresh)
  changes.observe(document.body,{childList:true,subtree:true})
  refresh()
  return () => {

    changes.disconnect()
    mobile?.dispose()
    removeShowcase()
    activeAd?.dispose()
  }
}
