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
  const css = document.createElement('style')
  css.textContent = '.shortFrame .shortPlay,.shortFrame .ocOpenClip{display:none!important}'
  document.head.append(css)
  const seen = new Set()
  const report = statusPanel()
  report('Waiting for a visible clip')
  let current, stop
  function activate(v) {
    if (current === v) return
    stop?.()
    current = v
    stop = null
    if (!v) return
    const original = v.getAttribute('src')
    const url = v.src
    const controller = new AbortController()
    let last = 'starting', tries = 0
    const progress = setInterval(() => {
      report(url.split('/').pop()+' · '+last+' · '+(v.paused?'paused':'playing')+' · '+v.currentTime.toFixed(1)+'s · ready '+v.readyState+' · '+(v.error?.message || v.error?.code || 'no media error'))
    },500)
    function retryPause() {
      if (!v.paused || v.ended || paused || document.hidden || blocked || tries >= 2) return
      tries++
      setTimeout(()=>{ if (!controller.signal.aborted && v.paused && !blocked) play() },250)
    }
    v.addEventListener('pause',retryPause)
    function tryGesture(e) {
      if (e.target === v) return
      if (v.paused && !paused && !v.ended) play()
    }
    document.addEventListener('touchend',tryGesture,{passive:true})
    let fallback = false, objectURL, timer, paused = false, blocked = false
    function play() {
      if (current !== v || paused || document.hidden) return
      v.defaultMuted = v.muted = v.playsInline = v.autoplay = true
      v.setAttribute('muted','')
      v.setAttribute('playsinline','')
      v.preload = 'auto'
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!paused && !blocked && !v.ended && (v.readyState < 2 || v.currentTime === 0 || v.paused)) recover()
      }, 4000)
      v.play().catch(error => {
        if (controller.signal.aborted) return
        last = error.name
        if (error.name === 'NotAllowedError') blocked = true
        else if (error.name === 'AbortError') retryPause()
        else if (error.name !== 'AbortError') recover()
      })
    }
    async function recover() {
      if (fallback || current !== v || paused || !original || document.hidden) return
      fallback = true
      last = 'fetching full clip'
      try {
        const response = await fetch(url,{cache:'no-store',signal:controller.signal})
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw Error('Clip unavailable')
        const blob = await response.blob()
        if (controller.signal.aborted || current !== v || paused) return
        last = 'full clip '+blob.size
        objectURL = URL.createObjectURL(url.endsWith('.mp4') ? blob.slice(0,blob.size,'video/mp4') : blob)
        v.src = objectURL
        v.load()
        play()
      } catch (error) {
        last = error.message
        if (!controller.signal.aborted) console.warn('Clip load failed',error)
      }
    }
    function tap(event) {
      if (event.type === 'keydown' && !['Enter',' '].includes(event.key)) return
      event.preventDefault()
      event.stopPropagation()
      if (!v.paused && v.readyState >= 2) {
        paused = true
        v.autoplay = false
        v.pause()
      } else {
        blocked = paused = false
        if (v.error) v.load()
        play()
      }
    }
    function resume() { if (document.hidden) v.pause(); else play() }
    function playing() { blocked = false; last = objectURL ? 'full clip' : 'stream' }
    v.addEventListener('playing',playing)
    v.addEventListener('error',recover)
    v.addEventListener('click',tap,true)
    v.addEventListener('keydown',tap,true)
    document.addEventListener('visibilitychange',resume)
    stop = () => {
      controller.abort()
      clearInterval(progress)
      v.removeEventListener('pause',retryPause)
      document.removeEventListener('touchend',tryGesture)
      clearTimeout(timer)
      v.removeEventListener('playing',playing)
      v.removeEventListener('error',recover)
      v.removeEventListener('click',tap,true)
      v.removeEventListener('keydown',tap,true)
      document.removeEventListener('visibilitychange',resume)
      v.autoplay = false
      v.pause()
      if (objectURL) {
        if (v.src === objectURL) { v.preload = 'none'; v.src = original }
        URL.revokeObjectURL(objectURL)
      }
    }
    play()
    if (v.error) recover()
  }
  const ratios = new Map()
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) if (seen.has(e.target)) ratios.set(e.target,e.intersectionRatio)
    let best, score = .39
    for (const [video,ratio] of ratios) {
      if (ratio > score) { best = video; score = ratio }
    }
    activate(best)
  },{threshold:[0,.4,.5,.6,.65,.8,1]})
  function scan() {
    for (const v of seen) if (!v.isConnected) {
      observer.unobserve(v)
      ratios.delete(v)
      seen.delete(v)
      if (current === v) activate(null)
    }
    document.querySelectorAll('.shortFrame video').forEach(v=>{
      if (!seen.has(v)) {
        seen.add(v)
        v.defaultMuted = v.muted = v.playsInline = true
        observer.observe(v)
      }
    })
  }
  // Measure within the scroll container too, in case the native observer misses the first frame.
  let frame = 0
  function measure() {
    frame = 0
    const stack = document.querySelector('.reelStack')
    if (!stack || document.hidden) return
    const rect = stack.getBoundingClientRect()
    let best, max = .39
    for (const v of seen) {
      const r = v.getBoundingClientRect()
      const ratio = (Math.min(r.bottom,rect.bottom,innerHeight)-Math.max(r.top,rect.top,0))/Math.max(1,r.height)
      if (ratio > max) { max = ratio; best = v }
    }
    if (best) activate(best)
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(measure) }
  document.addEventListener('scroll',schedule,true)
  window.addEventListener('resize',schedule)
  return {scan(){scan();schedule()}, dispose(){
    document.removeEventListener('scroll',schedule,true)
    window.removeEventListener('resize',schedule)
    cancelAnimationFrame(frame)
    observer.disconnect(); activate(null); css.remove(); report(null)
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
    else panel.textContent = 'V4 · '+message
  }
}
function installOnlyCats() {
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
    changes.disconnect()
    observer.disconnect()
    for (const dispose of clips.values()) dispose()
    activeAd?.dispose()
  }
}
