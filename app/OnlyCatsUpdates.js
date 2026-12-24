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

function mobileClips() {
  const version = 'OC6'
  const report = statusPanel()
  const css = document.createElement('style')
  css.textContent = [
    '.shortFrame .shortPlay,.shortFrame .ocOpenClip{display:none!important}',
    '.shortFrame video{touch-action:manipulation;pointer-events:auto}',
    '.shortFrame .ocResume{position:absolute;z-index:5;left:50%;transform:translate(-50%,-50%);min-height:52px;padding:10px 22px;background:#11101deb;color:white;border:1px solid #fffa;border-radius:30px;font:600 16px system-ui;touch-action:manipulation}',
    '.shortFrame .ocResume[hidden]{display:none!important}'
  ].join('')
  document.head.append(css)
  let current, release, frame
  function activate(v) {
    if(current===v)return
    release?.()
    current=v
    release=null
    if(!v)return
    const card=v.closest('.shortFrame')
    const source=v.src
    const control=document.createElement('button')
    control.type='button'
    control.className='ocResume'
    control.hidden=true
    card.append(control)
    const cancel=new AbortController()
    let blobURL, pending=false, attempted=false, manual=false, denied=false
    let time=v.currentTime, lastAdvance=0, began=performance.now(), state='loading', retries=0
    function show(label) {
      if(control.textContent!==label) control.textContent=label
      control.style.top=(v.offsetTop+v.offsetHeight/2)+'px'
      control.hidden=false
    }
    function moving() {
      return !v.paused && !v.ended && lastAdvance>0 && performance.now()-lastAdvance<650
    }
    function play() {
      if(current!==v || document.hidden || manual)return
      v.muted=true
      v.defaultMuted=true
      v.playsInline=true
      v.setAttribute('playsinline','')
      v.setAttribute('muted','')
      v.preload='auto'
      v.autoplay=true
      began=performance.now()
      v.play().catch(e=>{
        if(current!==v || cancel.signal.aborted || manual || moving())return
        state=e.name
        if(e.name==='NotAllowedError'){denied=true;show('▶ Play')}
        else if(e.name!=='AbortError')recover()
      })
    }
    async function recover() {
      if(pending || moving() || manual || denied || document.hidden || cancel.signal.aborted)return
      if(attempted){show('▶ Play');return}
      attempted=pending=true
      state='loading full clip'
      try{
        const r=await fetch(source,{cache:'no-store',signal:cancel.signal})
        if(!r.ok || r.headers.get('content-type')?.includes('text/html'))throw Error('HTTP '+r.status)
        const data=await r.blob()
        if(cancel.signal.aborted || moving() || manual || denied)return
        blobURL=URL.createObjectURL(data.slice(0,data.size,source.includes('.mp4')?'video/mp4':data.type))
        v.src=blobURL
        v.load()
        state='local playback'
        play()
      }catch(e){
        if(!cancel.signal.aborted){state=e.message;show('▶ Play')}
      }finally{pending=false}
    }
    function progress(){
      if(v.currentTime>time && !v.paused && !v.ended && !v.seeking){
        lastAdvance=performance.now()
        denied=false
        state='playing'
        control.hidden=true
      }
      time=v.currentTime
    }
    function tap(e){
      if(e.target!==v && e.target!==control)return
      if(e.type==='keydown' && !['Enter',' '].includes(e.key))return
      e.preventDefault()
      e.stopImmediatePropagation()
      if(e.target===v && control.hidden && moving()){
        manual=true
        v.autoplay=false
        v.pause()
        state='paused'
        show('▶ Play')
        return
      }
      manual=denied=false
      retries=0
      lastAdvance=0
      state='tap'
      show('Loading…')
      if(v.error || (!v.paused && !v.ended && v.readyState<2)){
        if(blobURL && v.error){v.src=source;URL.revokeObjectURL(blobURL);blobURL=null}
        attempted=false
        v.load()
      }
      if(v.ended)v.currentTime=0
      play()
    }
    function visible(){if(document.hidden)v.pause();else if(!manual)play()}
    function failed(){state='media '+v.error?.code;recover()}
    const timer=setInterval(()=>{
      progress()
      report(version+' '+source.split('/').pop()+' · '+state+' · '+v.currentTime.toFixed(1)+'s · ready '+v.readyState+' · '+(v.error?.message||''))
      if(manual || denied || document.hidden || moving() || v.ended)return
      const delay=performance.now()-Math.max(began,lastAdvance)
      if(delay>900 && v.paused && retries<1){retries++;play();return}
      if(delay>1800 && !v.controls)show('▶ Play')
      if(delay>3200 && !attempted)recover()
      if(delay>6000 && attempted && !pending && !v.controls){
        v.controls=true
        control.hidden=true
      }
    },250)
    function handle(e){if(!v.controls || e.target===control)tap(e); else if(e.target===v)e.stopPropagation()}
    card.addEventListener('click',handle,true)
    card.addEventListener('keydown',handle,true)
    v.addEventListener('error',failed)
    v.addEventListener('timeupdate',progress)
    document.addEventListener('visibilitychange',visible)
    release=()=>{
      cancel.abort()
      clearInterval(timer)
      card.removeEventListener('click',handle,true)
      card.removeEventListener('keydown',handle,true)
      v.removeEventListener('error',failed)
      v.removeEventListener('timeupdate',progress)
      document.removeEventListener('visibilitychange',visible)
      control.remove()
      v.autoplay=false
      v.controls=false
      v.pause()
      if(blobURL){
        if(v.src===blobURL){v.preload='none';v.src=source}
        URL.revokeObjectURL(blobURL)
      }
    }
    play()
    if(v.error)failed()
  }
  function measure(){
    frame=0
    let choice=null,score=.4
    for(const video of document.querySelectorAll('.shortFrame video')){
      const r=video.getBoundingClientRect()
      const s=video.closest('.reelStack')?.getBoundingClientRect()
      if(!r.width || !r.height || r.right<=0 || r.left>=innerWidth)continue
      const ratio=(Math.min(innerHeight,r.bottom,s?.bottom??innerHeight)-Math.max(0,r.top,s?.top??0))/r.height
      if(ratio>score){score=ratio;choice=video}
    }
    activate(choice)
  }
  function scan(){if(!frame)frame=requestAnimationFrame(measure)}
  document.addEventListener('scroll',scan,true)
  window.addEventListener('resize',scan)
  window.addEventListener('pageshow',scan)
  const resize=new ResizeObserver(scan)
  resize.observe(document.body)
  scan()
  return {scan,dispose(){
    document.removeEventListener('scroll',scan,true)
    window.removeEventListener('resize',scan)
    window.removeEventListener('pageshow',scan)
    resize.disconnect()
    cancelAnimationFrame(frame)
    activate(null)
    report(null)
    css.remove()
  }}
}

function individualSponsors() {
  const css = document.createElement('style')
  css.textContent = [
    '.sponsorBar[data-oc-dismissed]{display:none!important}',
    '.sponsorBar > button[aria-label="Dismiss sponsor"]{display:grid!important;place-items:center;position:relative;z-index:2;flex:0 0 44px;min-width:44px;width:44px;height:44px;padding:0;border:1px solid #ffffff55;border-radius:50%;background:#18161f;color:white;font:26px/1 system-ui;pointer-events:auto;touch-action:manipulation;cursor:pointer}'
  ].join('')
  document.head.append(css)
  try {sessionStorage.removeItem('ocBannerHidden')} catch {}
  function close(event) {
    const button = event.target.closest?.('.sponsorBar > button[aria-label="Dismiss sponsor"]')
    if (!button) return
    event.stopPropagation()
    event.preventDefault()
    const bar = button.closest('.sponsorBar')
    bar.dataset.ocDismissed = 'true'
  }
  window.addEventListener('click',close,true)
  return () => {
    window.removeEventListener('click',close,true)
    css.remove()
  }
}
function statusPanel() {
  if (!new URLSearchParams(location.search).has('clipdebug')) return () => {}
  const panel = document.createElement('output')
  panel.style.cssText = 'position:fixed;bottom:12vh;left:5%;width:90%;z-index:2147483647;background:#111;color:white;font:14px/1.5 monospace;padding:8px;pointer-events:none;overflow-wrap:anywhere'
  document.body.append(panel)
  return (message) => {
    if (message === null) panel.remove()
    else panel.textContent = 'V6 · '+message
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
    .sponsorBar[data-oc-dismissed]{display:none!important}
    .sponsorBar > button[aria-label="Dismiss sponsor"],.ocShow .ocX{display:grid!important;place-items:center;flex:0 0 44px;width:44px;height:44px;padding:0;border:1px solid #ffffff55;border-radius:50%;background:#18161f;color:white;font:26px/1 system-ui;cursor:pointer}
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
  const dismissed=new Set()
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
    const x=el('button','×','ocX')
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
    const button=event.target.closest?.('.sponsorBar > button[aria-label="Dismiss sponsor"]')
    if(!link && !button)return
    if(event.type==='keydown' && (!link || !['Enter',' '].includes(event.key)))return
    event.preventDefault()
    event.stopImmediatePropagation()
    if(button){
      const bar=button.closest('.sponsorBar')
      bar.dataset.ocDismissed='true'
      if(bar.dataset.ocSlot)dismissed.add(bar.dataset.ocSlot)
    }else show(indexOf(link),link)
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
    const x=el('button','×')
    x.type='button'
    x.setAttribute('aria-label','Dismiss sponsor')
    bar.append(link,x)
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
      if(!post || (slot==='first' && primary) || dismissed.has(slot)){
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
  const removeSponsors = individualSponsors()
  const mobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/.test(navigator.userAgent) ? mobileClips() : null
  const clips = new Map()
  let previous = location.pathname
  let fromSite = false
  let activeAd
  function prepare(video) {
    video.defaultMuted = true
    video.muted = true
    video.playsInline = true
    video.setAttribute('playsinline','')
    video.preload = 'metadata'
  }
  function showLink(video) {
    const frame = video.closest('.shortFrame')
    if (!frame || (!video.paused && video.readyState >= 2) || !video.currentSrc && !video.src) return
    let link = frame.querySelector('.ocOpenClip')
    if (!link) {
      link = document.createElement('a')
      link.className = 'ocOpenClip'
      link.textContent = 'Open video ↗'
      link.target = '_blank'
      link.rel = 'noopener'
      link.style.cssText = 'position:absolute;top:16px;left:12px;z-index:3;background:#141420;color:white;padding:12px 14px;border-radius:24px;font:600 15px/20px system-ui'
      frame.append(link)
    }
    link.href = video.currentSrc || video.src
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target
      if (!entry.isIntersecting) continue
      prepare(video)
      if (entry.intersectionRatio >= .65 && video.paused && !document.hidden) {
        setTimeout(() => {if (video.isConnected && video.readyState < 2) showLink(video)},3500)
        video.play().catch(() => showLink(video))
      }
    }
  }, {threshold:[0,.65]})
  function register(video) {
    let timer
    function watch() {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (video.paused || video.readyState < 2) showLink(video)
      },3500)
    }
    function playing() {
      clearTimeout(timer)
      video.closest('.shortFrame')?.querySelector('.ocOpenClip')?.remove()
    }
    function failed() { showLink(video) }
    function tapped() {
      if (video.paused) {
        prepare(video)
        watch()
      }
    }
    const frame = video.closest('.shortFrame')
    function click(event) {
      if (event.target === video || event.target.closest('.shortPlay')) tapped()
    }
    frame.addEventListener('click',click,true)
    video.addEventListener('playing',playing)
    video.addEventListener('error',failed)
    video.addEventListener('waiting',watch)
    observer.observe(video)
    if (video.error) failed()
    clips.set(video, () => {
      observer.unobserve(video)
      clearTimeout(timer)
      frame.removeEventListener('click',click,true)
      video.removeEventListener('playing',playing)
      video.removeEventListener('error',failed)
      video.removeEventListener('waiting',watch)
      frame.querySelector('.ocOpenClip')?.remove()
    })
  }
  function refresh() {
    if (previous !== location.pathname) {
      fromSite = !previous.startsWith('/ads/')
      previous = location.pathname
    }
    for (const [v,dispose] of clips) if (!v.isConnected) {
      dispose()
      clips.delete(v)
    }
    if (mobile) mobile.scan()
    else document.querySelectorAll('.shortFrame video').forEach(v => {
      if (!clips.has(v)) register(v)
    })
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
    close.textContent = '×'
    close.style.cssText = 'float:right;display:grid;place-items:center;width:44px;height:44px;padding:0;border-radius:50%;font:28px/1 system-ui;background:var(--soft);color:var(--mint);border:1px solid currentColor;cursor:pointer'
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
    removeSponsors()
    mobile?.dispose()
    removeShowcase()
    changes.disconnect()
    observer.disconnect()
    for (const dispose of clips.values()) dispose()
    activeAd?.dispose()
  }
}
