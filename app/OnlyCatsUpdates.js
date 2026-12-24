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

function installOnlyCats() {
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
    document.querySelectorAll('.shortFrame video').forEach(v => {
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
    changes.disconnect()
    observer.disconnect()
    for (const dispose of clips.values()) dispose()
    activeAd?.dispose()
  }
}
