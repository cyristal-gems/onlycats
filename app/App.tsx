'use client'
import Intro from './Intro'
import {movie} from './video'
import {useCallback,useEffect,useRef,useState,Fragment,type ReactNode} from 'react'
import {usePathname,useRouter} from 'next/navigation'
import Link from 'next/link'
import subtitles from './subtitles.json'
import gallery from './gallery.json'
import sideComments from './sideComments.json'
import threads from './threads.json'
import data from './data.json'
const {cats,ads}=data
import {clubCalendar,birthdayList,recommendations,trendPool,trendPicks,memberOfMonth,pollGroup,pollLaunch,pollPhotos,dispatches,journals,storySchedule,groupPeriod,groupResults,storyChoice,castStoryVote,fresh,active,day,purchase,calendar,rewardKey,awards,titles,type Reward,type State,type Photo} from './model'
import {connected,missing,read,write,media,request,spend,stateKey,localAccount,reward} from './store'
const tagline='A little mischief. A lot of whiskers.'
const links=[['/explore','Explore'],['/dashboard','Create'],['/messages','Inbox'],['/settings','Profile'],['/stories','Cat Tales'],['/saved','Saved'],['/subscriptions','Cat clubs'],['/notifications','Notifications'],['/admin','Moderation']]
const plans=['Public','Kitten Club','Biscuit Bakers','Chief Treat Tester']
const quoteReplies=['How many points for a perfectly tucked tail?','I call that an open floor plan.','I found one eye. Does that count?','Try the west wing after lunch.','I’ll check the kitchen for course two.','The floor is a very popular branch office.','Have you questioned the oak tree?','I’m on my way with my favorite pillow.','All hands on the dish rack!','I know a potter who can help.','Tell Barbara she can bring a friend.','Save me a warm towel!']
const thanks=['Two books and a promise to whisper.','That corner is the guest suite.','I knew I should have picked midnight blue.','I’ll ask my tailor about gingham.','I’m fresh out of patience. How about parsley?','Mostly the space bar. It’s the only one wide enough for a nap.','Good. Now we need the roses on board.','I’ll warm the other side for you.','Can you tie a knot in a shoelace?','I’m saving the biggest drop for you.','Barbara says you can visit on Sunday.','I’ll trade you a sleeve for it.','Take the purple ball. It curves left.','Best of three flashes?','Measure quickly. The tower is wobbling.','Yes, and very loud wings!','Track three, just after the rain.','That would explain the forecast indoors.','That whisker has been in rehearsals all week.','The return trip is all downhill.','I’ll pack the laces separately.','You start. I’ll come in on the purr.','Leave room for the crumb report.','Can you see any teeth marks?','I’ll tuck your card inside the cover.','I kept the softest blue just for you.']
const cover=(i:number)=>'/gallery/'+name(i)+'-cover.webp'
const avatar=(i:number)=>'/avatars/'+cats[i].name+'.webp'
const art=(i:number)=>'/founders/'+cats[i].name+'.webp'
const name=(i:number)=>cats[i].name
const url=(i:number)=>'/cat/'+name(i)
const badge=<span className="paw" role="img" title="Verified Paw · Original founder" aria-label="Verified Paw · Original founder"><svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true"><ellipse cx="3" cy="8" rx="2" ry="2.8"/><ellipse cx="8" cy="4" rx="2" ry="3"/><ellipse cx="13" cy="4" rx="2" ry="3"/><ellipse cx="17" cy="8" rx="2" ry="2.8"/><path d="M4 15q6-12 12 0c1 6-5 2-6 2s-7 4-6-2"/></svg></span>
const originals=Array.from({length:60},(_,id)=>({id,i:(id*5+5)%12,type:Math.floor(id/12)}))
const shorts=cats.slice(12,16).map((_,j)=>({id:60+j,i:12+j,type:5}))
const hasClip=(i:number)=>i>=12&&i<16
const specials=[{i:22,id:230,type:5},{i:6,id:231,type:5}]
const filmName=(i:number)=>i<0?'The Great Yarn Chase':i===22?'The Loaf Inspector':i===6?'The Blueberry Case':filmTitles[i-12]
const filmCaption=(i:number)=>i===22?'The bakery hired me for my nose. I take my work very seriously.':i===6?'My only witness has wings and a very convenient appointment elsewhere.':i<0?'Two cats. One ball of yarn. No brakes.':'My human calls it sharing. I call it a very generous tip.'
const posts=originals.flatMap((p,j)=>j<12&&j%3===0?[shorts[[2,1,0,3][j/3]],p]:j>=12&&j<22?[p,{id:64+j-12,i:16+j-12,type:0}]:[p])
const profilePosts=cats.flatMap((_,i)=>[...journals[i],dispatches[i]].map((_,j)=>({id:100+i*5+j,i,type:6+j})))
const archive=[...posts,...profilePosts]
const captions=["The bow tie is required. The books are mostly for height.","I heard “think outside the box.” Why would I leave?","You can see the purple collar? Give me a minute.","The bow took two minutes. The fluff took all morning.","The bib is on. What seems to be the delay?","My human said to press any key. I pressed all of them.","Day three undercover. The roses suspect nothing.","Two warm paws and enough blanket for one more.","Rain on the window. All paws remain ashore.","Half ginger, half midnight. Both sides want breakfast.","I wore my forest bandana. The trees wore theirs.","The sweater is a small. The ears are sold separately.","One loose end and this whole purple ball is mine.","My balcony has the best seats in the house. The light show starts just after sunset.","Cooking with Tofu · The first rule of brunch is to sit close enough to catch a falling pancake.","I came to smell the flowers. One of them buzzed.","I know this record by heart. It goes round and round.","These curtains used to be white. Now they’re part me.","I asked for a little pink in the background. The florist heard a little cat in the foreground.","This is my starting position. One ear on the kitchen, one eye on the competition.","The little zipper pocket is my window seat. I like to watch the packing.","I saved you a seat. You can have the high notes.","My human rolls the dough. I handle the tongue test from a safe distance.","That crescent moon was a full biscuit last week. Who took a bite?","The sign says quiet. My book has a very exciting ending.","A basket for scraps, a basket for buttons, and both baskets for me."]
const extras=['My bow tie stays on for Sunday judging.','The packing paper is my new ceiling.','The treat tin betrayed me again.','Please rotate the cushion toward the sun.','Dinner was six minutes late.','Today I joined three meetings on mute.','I found tiny footprints by the fence.','Come sit beside me for a story.','Rain on the window. All paws indoors.','Wet clay remembers every toe.','Porch log, day 42. Two new sparrows.','I tested the radiator for four hours.']
const mystery=['I called the library to order. A fishy bookmark fell out of the cookbook.','The box arrived empty. The bottom smelled like lunch.','I hid by the pantry. Somebody whispered, “Where’s the bread?”','A crumb on my velvet cushion! I called the detective immediately.','Everyone looked at my bib. Those are yesterday’s crumbs.','I checked the shopping list. Tuna, bread, and a tiny chef’s hat.','The squirrel has an alibi. He was at a nut convention.','I remember a little cream kitten borrowing my mixing bowl.','I spotted a trail of crumbs heading east across the kitchen tiles.','My widest bowl is missing. Someone left a thank-you note in flour.','From the porch I could see a picnic blanket and twelve little plates.','Mystery solved! Tofu made us all tuna sandwiches. I saved you a seat.']
const pastimes=['Judging loaf posture','Renovating cardboard boxes','Purple-collar hide-and-seek','Ranking sunny windows','Reviewing dinner','Attending video calls','Following squirrel tracks','Making blanket biscuits','Forecasting sink storms','Testing pottery','Naming porch birds','Reviewing tiny sweaters','Goalkeeping with purple yarn','Counting balcony fireflies','Hosting pancake brunch','Tracking butterflies','Spinning records','Scouting sunny curtains','Arranging roses','Racing upstairs','Packing suitcases','Piano improvisation','Scoring pastry shapes','Mapping the moon','Reading mysteries','Testing quilts']
const squads=[
 {id:'brunch',title:'Brunch Bunch',color:'#f6c586',ids:[14,4,22,7],line:'Pancakes, biscuits and very serious taste tests.'},
 {id:'zoom',title:'Zoom Crew',color:'#ffa699',ids:[12,19,1,5],line:'One loose string and the whole room is a racetrack.'},
 {id:'moon',title:'Moon Chasers',color:'#c8baff',ids:[13,2,23,6],line:'On watch from the first firefly to the last porch light.'},
 {id:'trail',title:'Trail Tails',color:'#9bd9ba',ids:[10,8,15,20],line:'Field notes from the garden, the windowsill and beyond.'},
 {id:'studio',title:'Studio Paws',color:'#9dcff7',ids:[9,16,18,21,25],line:'Fresh clay, vinyl records and the occasional tangled thread.'},
 {id:'velvet',title:'Velvet Lounge',color:'#f5b7d8',ids:[0,3,11,17,24],line:'Good books, soft blankets and a strict no-alarm policy.'}
]
const squadOf=(i:number)=>squads.find(team=>team.ids.includes(i))!
const squadUrl=(team:typeof squads[number])=>'/explore/squads/'+team.id
function SquadFaces({ids}:{ids:number[]}){return <span className="sqFaces" aria-hidden="true">{ids.map(i=><Portrait key={i} small i={i}/>)}</span>}
const groups=[
 {title:'The Biscuit Brigade',badge:'Star Baker',cast:[22,14,4,7,9,18],episodes:[
 ['The runaway pancake','One pancake slips off Tofu’s stack and rolls toward the kitchen door. How should we catch it?','Call the goalie','Boba slides a plate under the pancake. Tofu gives him the golden spatula.','Open the door','The pancake lands in the picnic basket. Delivery complete!'],
 ['The brunch bell','Tofu needs a sound to announce pancakes.','Tap a spoon','The kitchen band joins in. Breakfast gets an encore.','Try a tiny meow','Grandpa hears it from three rooms away. He brings enough plates for everyone.']]},
 {title:'Midnight Patrol',badge:'Star Scout',cast:[23,13,6,8,10,2,15,19,20],episodes:[
 ['The second moon','Luna sees a light among the fireflies. Orbit thinks it’s a second moon.','Zoom in','It has whiskers. Grandpa is looking back through the window.','Check the pond','A frog jumps in and the moon becomes a hundred silver dots.'],
 ['Crumbs at midnight','Mochi follows a butterfly and finds a trail of crumbs.','Follow the crumbs','A squirrel is arranging a surprise picnic. You are on the guest list.','Look up','Barbara the finch is shaking out a tiny picnic blanket.']]},
 {title:'The Cushion Club',badge:'Story Keeper',cast:[24,25,0,1,3,5,11,12,16,17,21],episodes:[
 ['The last page','Two cats chased a ball of yarn right through Honey’s book. The last page is missing!','Ask Pearl','She stitched the ending into a quilt. Everyone gets tucked in for the finale.','Write a new ending','The dragon opens a bookshop. Its first customer orders a lightly toasted mystery.'],
 ['The blanket fort','Boba has claimed the purple yarn. What should Pearl use for the last quilt square?','Choose velvet','Princess Floof promptly declares the fort her summer palace.','Choose stripes','KeyboardGremlin blends right in. The blanket starts typing.']]}
]
const clubOf=(i:number)=>groups.findIndex(g=>g.cast.includes(i))
function Badges({flags}:{flags:State['flags']}){
const badges=[...groups.map(g=>g.badge),'Perfect Pairs']
return <section className="card"><h2>My badges</h2><div className="actions">{badges.map((b,i)=><span key={b} className={flags[i===3?'matchBadge':'storyBadge'+i]?'wonBadge':'pendingBadge'}>{flags[i===3?'matchBadge':'storyBadge'+i]?'★ ':'☆ '}{b}</span>)}</div><p>Vote in each fan group and match all four pairs.</p></section>}
const previews=[
 [['Boba races across the tiles with a plate. Will he reach it in time?','The pancake rolls through the doorway toward a picnic basket.'],['A spoon taps the mixing bowl. Something taps back.','Tofu lets out a tiny squeak. A sleepy face appears in the doorway.']],
 [['The telescope comes into focus. Something on the moon just twitched.','A ripple splits the moon in two. Something is about to jump.'],['The last crumb leads to a tiny checked tablecloth.','There’s a rustle overhead and another shower of crumbs.']],
 [['Pearl pulls a folded square of fabric from the bookcase.','A dragon dips a claw in ink and starts a shopping list.'],['A very particular visitor arrives for a royal inspection.','The quilt starts making little clicking sounds.']]
]
function Club({group,now,flags,update,signedIn,cast}:{group:number,now:number,flags:State['flags'],update:(keys:State['flags'])=>void,signedIn:boolean,cast:(choice:number)=>void}){
const {date,start,end,status}=storySchedule(group,now)
const g=groups[group],joined=flags['group'+group],episode=date%2
const [title,question,a,,b]=g.episodes[episode]
const [profile,slot]=pollPhotos[group][episode]
const still=gallery[profile][slot]
const selected=storyChoice(flags,group,date)
const results=groupResults(group,date,now)
const format=(t:number)=>new Date(t).toLocaleString('en-US',{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})
return <section className="card fanGroup" id={group===1?"midnight":"group-"+group}><div className="byline"><Portrait i={g.cast[0]} small/><h2>{g.title}</h2>{status==='Ended'?<button onClick={()=>document.getElementById('results-'+group)?.focus()}>Previous Clowder Vote</button>:(signedIn?<button aria-pressed={!!joined} onClick={()=>update({['group'+group]:!joined})}>{joined?'Leave group':'Join The Clowder To Vote'}</button>:<Link className="btn primary" href="/signup">Join The Clowder To Vote</Link>)}</div>
{joined&&<div className="strip">{g.cast.map(i=><Link key={i} href={url(i)}><Portrait i={i} small/>{name(i)}</Link>)}</div>}
<div className="pollSchedule" style={{columnGap:16}}>{status==='Upcoming'?<><strong data-status="Upcoming">Pending Clowder Vote</strong>{' '}<time style={{whiteSpace:'nowrap'}} dateTime={new Date(start).toISOString()}>{new Date(start).toLocaleDateString('en-US',{timeZone:'America/New_York',month:'long',day:'numeric',year:'numeric'})}</time></>:<><strong data-status={status}>{status}</strong><time dateTime={new Date(end).toISOString()}>{status==='Ended'?'Closed ':'Closes '}{format(end)}</time></>}</div>
<div className="pollOpening"><img className="pollStill" src={still.src} alt={still.alt} loading="lazy"/><div><small>Story poll · Episode {episode+1}</small><h3>{title}</h3><p>{question}</p></div></div>
{!results&&<div className="endingChoices">{[a,b].map((label,j)=><button key={j} disabled={status!=='Open'||selected!==null||!signedIn} aria-pressed={selected===j} onClick={()=>cast(j)}><strong>{label}</strong><span>{previews[group][episode][j]}</span>{status!=='Upcoming'&&<b>{selected===j?'✓ Your vote':selected===null?'Vote for this ending':'Other ending'}</b>}</button>)}</div>}
{status==='Open'&&!signedIn&&<div className="pollJoin"><Link href="/signin">Sign In To Vote</Link></div>}
{status==='Open'&&selected!==null&&<p role="status">Vote saved · ★ {g.badge}</p>}
{results&&<div className="pollResult" id={"results-"+group} role="region" aria-label={g.title+" results"} tabIndex={-1}>{[a,b].map((label,j)=><div key={j}><p>{label}{j===results.winner?' · Winner':''}{selected===j?' · Your vote':''} <strong>{results.percent[j]}%</strong></p><meter min={0} max={100} value={results.percent[j]} aria-label={label}/></div>)}<h3>{g.episodes[episode][2+2*results.winner]}</h3><p>{g.episodes[episode][3+2*results.winner]}</p></div>}
</section>}
function Pairs({date,win,signedIn}:{date:number,win:()=>void,signedIn:boolean}){
const [round,reset]=useState(0),[open,turn]=useState<number[]>([]),[found,match]=useState<number[]>([]),[moves,count]=useState(0)
const deck=[0,1,2,0,3,2,3,1].map(n=>(date+round+5*n)%cats.length)
if(round>0){let seed=date+round;for(let j=7;j>0;j--){seed=(seed*48271)%2147483647;const k=seed%(j+1);[deck[j],deck[k]]=[deck[k],deck[j]]}}
function flip(j:number){
 if(found.includes(deck[j])||open.length===1&&open[0]===j)return
 if(open.length!==1){turn([j]);return}
 count(moves+1)
 if(deck[open[0]]===deck[j]){match([...found,deck[j]]);turn([]);if(found.length===3&&signedIn)win()}
 else turn([...open,j])
}
return <section className="card"><p role="status">{found.length===4?'All four pairs found!':'Find four matching cats.'} · {moves} turns</p>
<div className="pairs">{deck.map((i,j)=>{const up=open.includes(j)||found.includes(i);return <button key={j} disabled={found.includes(i)} aria-label={up?name(i):'Card '+(j+1)} onClick={()=>flip(j)}>{up?<Portrait i={i}/>:j+1}</button>})}</div>
<button onClick={()=>{reset(round+1);turn([]);match([]);count(0)}}>New round</button>{!signedIn&&<p><Link href="/signup">Create an account to collect badges</Link></p>}</section>}

function SnackDesk(){
 const [pick,choose]=useState(-1)
 const requests=['A mountain of tuna','A second breakfast','A box to sit in']
 const replies=['My human crossed out “mountain” and drew a tiny fish. Negotiations continue.','My human wrote “lunch.” Clever. I’ll allow it.','Approved! The box arrived with groceries inside. I’ll help unpack.']
 return <section className="snackDesk"><small>KeyboardGremlin’s snack budget</small><h3>What should I ask my human to put on the shopping list?</h3>
 {pick<0?<div className="actions">{requests.map((text,j)=><button key={j} onClick={()=>choose(j)}>{text}</button>)}</div>:<div role="status"><strong>{requests[pick]}</strong><p>{replies[pick]}</p><button onClick={()=>choose(-1)}>Ask for something else</button></div>}</section>
}
const replies=["How many books tall do I need to be to get a library card?", "I’d keep the corner with the little handle.", "The collar is the only reason I found you.", "Is the bow available in picnic blanket sizes?", "I’m bringing the menu. You bring the patience.", "Which key did you like best? 😹", "The daisies promised they wouldn’t tell.", "I’ve saved you the soft side of the blanket.", "Do you need a first mate for the sink?", "That bowl looks just right for catching raindrops.", "Please tell Barbara I like her new nest.", "I have a spare patch of sunshine if you need one.", "I’ll take the next shift in goal.", "A rematch at dusk seems fair.", "I volunteer to measure the stack.", "Was it the flower with the tiny striped sweater?", "Play the one with the birds on it.", "I thought those were embroidered clouds.", "That last little whisker really ties it together.", "Save some speed for the trip back.", "The shoes can ride in my backpack.", "Can we try a duet in the key of meow?", "I’ll take notes from the pastry case.", "I have an excellent view of the other half from here.", "I’m putting my name on the waiting list.", "Can you save the blue scraps for my scarf?"]
const slug=(i:number)=>'/ads/'+ads[i][0].toLowerCase().replace('+','plus')
function Portrait({i,small=false}:{i:number,small?:boolean}){return <img className={small?'avatar':'photo'} decoding="async" src={small?avatar(i):art(i)} loading={small?'lazy':'eager'} alt={name(i)+' · '+(cats[i].alt||cats[i].bio.split('.')[0])} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src='/icon.svg'}}/>}
function Modal({children,close,large=false}:{children:ReactNode,close:()=>void,large?:boolean}){
const ref=useRef<HTMLDialogElement>(null)
useEffect(()=>{const d=ref.current!,last=document.activeElement as HTMLElement;d.showModal();return()=>{d.close();last?.focus()}},[])
return <dialog ref={ref} aria-label="OnlyCats" className={large?'viewer':''} onCancel={close}><button className="block ml-auto mb-3" onClick={close}>Close ×</button>{children}</dialog>}
function sponsorUrl(i:number){return '/sponsors/'+i+'.webp'}
function SponsorPhoto({i}:{i:number}){return <img className="sponsorPhoto" loading="lazy" src={sponsorUrl(i)} alt={['Ginger cat resting in a shipping box','White cat investigating tuna','Tabby playing with yarn','Gray cat sniffing fresh catnip','Tuxedo cat beside parcel deliveries','Kitten on a scratching post','Cat chasing a laser dot','Cat asleep by a television','Loafing cat beside a graduation cap','Brown tabby peering over a laptop'][i]}/>}
function usesMobilePlayer(){
 return window.matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/.test(navigator.userAgent)
}
function SponsorBar({index:seed}:{index:number}){
const [index,rotate]=useState(seed)
const [hover,setHover]=useState(false),[focus,setFocus]=useState(false)

useEffect(()=>{
 if(hover||focus)return
 const interval=setInterval(()=>{if(!document.hidden)rotate(n=>(n+1)%ads.length)},10000)
 return()=>clearInterval(interval)
},[hover,focus])
return <div className="sponsorBar" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setFocus(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}}>
<a role="button" tabIndex={0} aria-haspopup="dialog"><SponsorPhoto i={index}/><span><small>Sponsored</small><strong>{ads[index][0]}</strong></span><span>{ads[index][1]}</span></a>
</div>
}
function clipUrl(i:number,ext:string){return ext==='webm'?movie(name(i)):'/clips/'+name(i)+'.'+ext}
function Clip({i,playing=false}:{i:number,playing?:boolean}){
const ref=useRef<HTMLVideoElement>(null)
const [failed,setFailed]=useState(false)
useEffect(()=>{const el=ref.current;if(!el)return
const ob=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)el.pause();else el.play()?.catch(()=>{})})
ob.observe(el);return()=>ob.disconnect()},[])
return <div className="clip">{failed?<Portrait i={i}/>:<video ref={ref} aria-label={filmName(i)} autoPlay poster={clipUrl(i,'webp')} src={clipUrl(i,'webm')} controls playsInline muted loop preload="none" onError={()=>setFailed(true)}><track default kind="captions" srcLang="en" label="English" src={clipUrl(i,'vtt')}/></video>}<small>{failed?'Video unavailable': '0:06'} · {filmName(i)}</small></div>}
function ShortVideo({i,id,flags,toggle,advance,tale=false}:{tale?:boolean,advance:()=>void,i:number,id:number,flags:State['flags'],toggle:(key:string)=>void}){
 const ref=useRef<HTMLVideoElement>(null)
 const [paused,pause]=useState(true),[failed,fail]=useState(false)
 const original=i<0,title=filmName(i)
 const cues=subtitles[(original?'Intro':name(i)) as keyof typeof subtitles]
 const [line,caption]=useState(cues[0].text)
 function syncText(t:number){caption(cues.find(c=>c.start<=t&&t<c.end)?.text||'')}
 const poster=original?'/clips/Intro.webp':clipUrl(i,'webp')
 const manual=useRef(false)
 useEffect(()=>{
  const el=ref.current
  if(!el || usesMobilePlayer())return
  let visible=false
  function sync(){
   if(!visible||document.hidden){el!.pause();return}
   if(el!.ended)el!.currentTime=0
   if(!manual.current)el!.play()?.catch(()=>pause(true))
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.65;sync()},{threshold:[0,.65]})
  observer.observe(el)
  document.addEventListener('visibilitychange',sync)
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);el.pause()}
 },[])
 function play(){
  const el=ref.current
  if(!el)return
  if(failed){fail(false);el.load()}
  manual.current=!el.paused
  if(manual.current)el.pause()
  else el.play()?.catch(()=>pause(true))
 }
 return <article className="shortFrame" aria-label={title} style={{backgroundImage:'url('+poster+')'}}>
 <video ref={ref} onTimeUpdate={e=>syncText(e.currentTarget.currentTime)} onSeeked={e=>syncText(e.currentTarget.currentTime)} playsInline muted tabIndex={0} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}}} onEnded={advance} preload="none" poster={poster} src={original?movie('Intro'):clipUrl(i,'webm')} aria-label={title} onPlaying={()=>pause(false)} onPause={()=>pause(true)} onError={()=>fail(true)} onClick={play}>
 <track kind="captions" srcLang="en" label="English" src={original?'/clips/Intro.vtt':clipUrl(i,'vtt')}/></video>
 {(failed||paused)&&<button className="shortPlay" aria-label={(failed?'Retry ':'Play ')+title} onClick={play}>{failed?'Retry':'▶'}</button>}
 <div className="shortSubtitle" lang="en">{failed?"":line}</div>
 <div className="shortInfo">{original?<strong>OnlyCats Original</strong>:<Link href={url(i)}><Portrait i={i} small/>@{name(i)}</Link>}
 <h2>{title}</h2>{!tale&&<p>{filmCaption(i)}</p>}
 {!original&&<div className="shortTools"><button aria-pressed={!!flags['l'+id]} onClick={()=>toggle('l'+id)}>{flags['l'+id]?'♥ Liked':'♡ Like'}</button><button aria-pressed={!!flags['s'+id]} onClick={()=>toggle('s'+id)}>{flags['s'+id]?'Saved ✓':'Save'}</button></div>}</div>
 </article>
}
function ClipGrid({flags,toggle,start}:{start:number,flags:State['flags'],toggle:(key:string)=>void}){
 const [category,filter]=useState('All')
 const [active,mark]=useState(0)
 const stack=useRef<HTMLElement>(null)
 useEffect(()=>{const j=shown.findIndex(p=>p.i===start);if(j>=0&&start>=0)select(j)},[start])
 const shown=[shorts[2],specials[1],specials[0],{id:-1,i:-1}].filter(p=>category==='All'||(p.i<0?'Play':p.i===6?'Mystery':'Food')===category)

 function select(j:number){
 const el=stack.current
 if(!el)return
 mark(j)
 el.scrollTo?.({top:j*el.clientHeight,behavior:'instant'})
 const v=el.children[j]?.querySelector?.('video')
 if(v && !usesMobilePlayer()){v.currentTime=0;v.play()?.catch(()=>{})}
 }
 return <div className="clipShelf"><div className="categories" role="group" aria-label="Filter clips">{['All','Play','Food','Mystery'].map(c=><button key={c} aria-pressed={category===c} onClick={()=>{mark(0);filter(c)}}>{c}</button>)}</div>
 <div className="filmRoom"><section key={category} ref={stack} className="reelStack" tabIndex={0} onScroll={e=>{const el=e.currentTarget;mark(Math.round(el.scrollTop/el.clientHeight))}} aria-label="Clips. Swipe vertically or use the up and down keys." onKeyDown={e=>{
 if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return
 e.preventDefault()
 const el=e.currentTarget
 el.scrollBy({top:(e.key==='ArrowDown'?1:-1)*el.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }}>
 {shown.map((p,j)=><ShortVideo key={p.i} i={p.i} id={p.id} flags={flags} toggle={toggle} advance={()=>select((j+1)%shown.length)}/>)}
 </section><aside className="filmIndex"><h2>Playlist</h2><ol className="taleList" aria-label="Clip playlist">{shown.map(({i},j)=><li key={i}><button onClick={()=>select(j)} aria-current={active===j?'true':undefined}><img src={i<0?'/clips/Intro.webp':clipUrl(i,'webp')} alt=""/><span><strong>{filmName(i)}</strong><small>{i<0?'OnlyCats Original':'@'+name(i)}</small></span></button></li>)}</ol></aside></div></div>}
function Join({watching=true}:{watching?:boolean}){
return <section className="welcomePanel">
<img className="welcomePhoto" src="/join.webp" width="1774" height="887" alt="SirLoafington, KeyboardGremlin and PrincessFloof peeking over a blue sofa"/>
<div className="welcomeCopy">{watching?<h2>To keep watching, sign in or create an account.</h2>:<><h2>Join <em>OnlyCats</em></h2><p>Follow your favorite cats, save their best moments and cheer them on with treats.</p><small>10 Catnip Credits to start · Membership by approval</small></>}
<div className="actions"><Link href="/signin" className={watching?'btn primary':'btn'}>Sign in</Link><Link href="/signup" className={watching?'btn':'btn primary'}>Apply For Membership</Link></div></div></section>}
const filmTitles=['The Yarn Match','Fireflies at Dusk','Cooking with Tofu · Pancake Tower','A Butterfly in the Greenhouse']
const taleAuthors=[12,13,15]
const talePath=(i:number,edition:number)=>'/stories/'+name(i)+'/'+edition
const filmLink=(i:number)=>taleAuthors.includes(i)?'/stories/'+name(i):'/clips/'+name(i)
function CatTales({edition,start,signedIn,flags,toggle}:{edition:number,start:number,signedIn:boolean,flags:State['flags'],toggle:(key:string)=>void}){
 const single=start>=0
 const order=single?[start]:taleAuthors
 const stack=useRef<HTMLElement>(null)
 const [finished,finish]=useState(false)
 const viewer=signedIn?(sessionStorage.ocUser||sessionStorage.uid||'member'):'guest'
 const storageKey='watchedTales:'+viewer
 const seen=useRef(new Set<number>())
 useEffect(()=>{
  const [date,items]=(localStorage[storageKey]||'').split(':')
  if(date===String(edition)&&items)seen.current=new Set(items.split(',').map(Number))
 },[edition,storageKey])
 function scroll(index:number){
  const el=stack.current
  if(!el||index<0||index>=order.length)return
  el.scrollTo?.({top:el.clientHeight*index,behavior:'instant'})
  const target=el.children[index]?.querySelector?.('video')
  if(target && !usesMobilePlayer()){target.currentTime=0;target.play()?.catch(()=>{})}
 }
 function complete(index:number){
  seen.current.add(order[index])
  localStorage[storageKey]=edition+':'+Array.from(seen.current).join(',')
  if(!signedIn&&seen.current.size>=3){finish(true);return}
  if(single){finish(true);return}
  const next=order.findIndex(c=>!seen.current.has(c))
  if(index===order.length-1&&next<0){finish(true);return}
  scroll(index===order.length-1?next:index+1)
 }
 if(finished&&!signedIn&&seen.current.size>=3)return <Join/>
 if(finished)return <div className="card taleEnd"><h2>{single?filmTitles[start-12]:'You’re all caught up'}</h2><div className="actions"><button onClick={()=>finish(false)}>{single?'Replay Tale':'Watch Again'}</button>{single&&<Link href="/stories">All Cat Tales</Link>}</div></div>
 return <section ref={stack} className="reelStack taleReels" aria-label="Cat Tales" tabIndex={0} onKeyDown={e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const el=e.currentTarget
  scroll(Math.round(el.scrollTop/el.clientHeight)+(e.key==='ArrowDown'?1:-1))
 }}>
 {order.map((i,j)=><ShortVideo tale key={i} i={i} id={60+i-12} flags={flags} toggle={toggle} advance={()=>complete(j)}/>)}
 </section>
}
function FeedEdge({advance}:{advance:()=>void}){
const edge=useRef<HTMLDivElement>(null)
const action=useRef(advance)
useEffect(()=>{action.current=advance},[advance])
useEffect(()=>{
 const node=edge.current
 if(!node)return
 let done=false
 function reveal(){if(!done){done=true;action.current()}}
 if(typeof IntersectionObserver==='undefined'){
   const check=()=>{if(node!.getBoundingClientRect().top<window.innerHeight+800)reveal()}
   window.addEventListener('scroll',check,{passive:true})
   window.addEventListener('resize',check)
   check()
   return()=>{window.removeEventListener('scroll',check);window.removeEventListener('resize',check)}
 }
 const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))reveal()
 },{rootMargin:'0px 0px 800px'})
 observer.observe(node)
 return()=>{done=true;observer.disconnect()}
},[])
return <div ref={edge} aria-hidden="true" style={{height:1}}/>
}
function Premiere(){
 const [i,pick]=useState(13)
 const [failed,fail]=useState(false)
 const video=useRef<HTMLVideoElement>(null)
 useEffect(()=>{
 const el=video.current
 if(!el)return
 const ob=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)el.play()?.catch(()=>{});else el.pause()})
 ob.observe(el);return()=>ob.disconnect()
 },[i,failed])
 const href=filmLink(i)
 return <section className="premiere" aria-label="Featured films">
 <div className="premiereArt" style={{backgroundImage:'url('+art(i)+')'}}>
 {!failed&&<video key={i} ref={video} muted playsInline autoPlay loop poster={art(i)} aria-hidden="true" src={clipUrl(i,'webm')} onError={()=>fail(true)} onTimeUpdate={e=>{if(e.currentTarget.currentTime>=3)e.currentTarget.currentTime=0}}/>}</div>
 <div className="premiereText"><small>OnlyCats Originals</small><h1>{i===14?'Pancake Tower':filmTitles[i-12]}</h1>
 <Link href={url(i)} className="starLink"><Portrait small i={i}/>@{name(i)}</Link>
 <p>{['Boba has the perfect shot. If only the goal would stop moving.','The porch lights are out. Luna’s counting the tiny lights that stayed behind.','The chef would like a word with whoever put the butter out of reach.','Mint follows a pair of wings through the greenhouse.'][i-12]}</p>
 <Link className="btn primary" href={href}><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 1L15 8 3 15Z" fill="currentColor"/></svg>{taleAuthors.includes(i)?'Watch Tale':'Play Clip'}</Link></div>
 <div className="filmChoices" role="group" aria-label="Choose a film">{[12,13,14,15].map(j=><button key={j} aria-pressed={j===i} onClick={()=>{fail(false);pick(j)}}><img src={art(j)} alt=""/><span>{filmTitles[j-12]}</span></button>)}</div>
 </section>
}
const offlineCopy=process.env.NEXT_PUBLIC_ONLYCATS_FILE==='yes'
const birthdays=cats.map(c=>c.birthday)
const calendarLabel=(when:number,year=false)=>new Date(when).toLocaleDateString('en-US',{timeZone:'UTC',month:'long',...(year?{year:'numeric'}:{day:'numeric'})})
function ClubCalendar({now}:{now:number}){
 const {history}=clubCalendar(now,cats.length)
 const dates=birthdayList(now,birthdays)
 return <><Link className="calendarBack" href="/explore">Explore Members</Link><h1>Club Calendar</h1>
 <h2>Member of the Month Archive</h2>
 <div className="clubDates">{history.map(({when,i})=><Link className="dateItem" key={when} href={url(i)}><Portrait small i={i}/><span><small>{calendarLabel(when,true)}</small>{name(i)}</span></Link>)}</div>
 <h2>Birthday Calendar</h2><div className="clubDates">{dates.map(({i,next,left})=><Link className="dateItem" key={i} href={url(i)}><Portrait small i={i}/><span><small>{left?calendarLabel(next*day):'Happy Birthday Today!'}</small>{name(i)}</span></Link>)}</div></>
}
function MemberPicks({flags}:{flags:State['flags']}){
 const picks=recommendations(cats.map(c=>c.topic),cats.map((_,i)=>squadOf(i).id),flags,archive)
 if(!picks.length)return null
 return <section className="memberPicks"><h2>Cats You Might Like</h2><p>Based on your follows, likes and saves.</p><div className="clubDates">{picks.map(({i,followed})=><Link className="dateItem" key={i} href={url(i)}><Portrait small i={i}/><span>{name(i)}<small>{followed?squadOf(i).title:pastimes[i]}</small></span></Link>)}</div></section>
}
const policies={
 privacy:['Privacy Policy','Browsing and accounts','You can explore without signing in. The standalone file keeps accounts and activity in this browser. Clearing site data removes local accounts and uploads.','Membership and posts','When online membership is enabled, Supabase stores your email, account, preferences, credits and submissions. Moderators see applications and pending posts. Approved updates are public under an alias. Resend handles application emails when enabled.','Your choices','Manage notifications in Settings. We use browser storage for sessions and preferences. Sponsors receive no click reports. Email us to request access, correction or deletion of account data.'],
 terms:['Terms of Use','Your membership','Keep login details private and use an email you control. Membership requires approval. Access may be suspended for abuse or violations of our guidelines.','Sharing your work','Only submit material you have permission to share. You retain ownership and allow OnlyCats to display your submissions in the club. We may review or remove posts.','Catnip Credits','Credits are for in-app activities only. They have no cash value and cannot be purchased or withdrawn.'],
 guidelines:['Community Guidelines','Keep it cat-friendly','Share cat stories suitable for families. Keep people, addresses, contact details and private conversations out of posts.','Protect cats and members','Never endanger animals for a photo. No cruelty, sexual or suggestive content, harassment, impersonation, spam or scams.','Report a concern','Email the profile or post link and a short description. Please leave out passwords and private information. Moderators can remove submissions or restrict access.']
}
function Policy({kind}:{kind:keyof typeof policies}){
 const [title,...sections]=policies[kind]
 return <article className="card policyPage"><h1>{title}</h1>{sections.map((line,j)=>j%2?<p key={j}>{line}</p>:<h2 key={j}>{line}</h2>)}<p>Contact <a href="mailto:cyrisjoseph@outlook.com" style={{display:'inline',margin:0,fontSize:'inherit',textDecoration:'underline',textUnderlineOffset:'0.18em'}}>OnlyCatsHQ</a> for questions or concerns.</p></article>
}
function Trends({now,state,renderPost}:{now:number,state:State,renderPost:(p:typeof posts[number])=>ReactNode}){
 const [expanded,expand]=useState<number|null>(null)
 const items=trendPool(specials,profilePosts,posts).filter(p=>!state.flags['removedPost '+p.id]).map(p=>({...p,squad:squadOf(p.i).title,comments:4+Number(p.id%3===1)+(state.comments[p.id]?.length||0)}))
 const picks=trendPicks(items,groupPeriod(now).date)
 return <section className="dailyTrends" aria-label="Trending today">
 <div className="trendHeading"><h2>Trending Today</h2><time>{new Date(now).toLocaleDateString('en-US',{timeZone:'America/New_York',month:'long',day:'numeric'})}</time></div>
 {picks.map(({title,post:p},rank)=>{
 const open=expanded===p.id
 const image=p.type===5?null:gallery[p.i][(p.type-6)/2]
 return <article className="trendPick" data-post={p.id} key={p.id}>
 <button className="trendSummary" aria-expanded={open} onClick={()=>expand(open?null:p.id)}>
 <span className="trendIndex">{String(rank+1).padStart(2,'0')}</span>
 {image&&<img src={image.src} alt={image.alt} loading="lazy"/>}
 <span className="trendText"><small>{title}</small><strong>{p.type===5?filmName(p.i):title==='Trending Squad'?p.squad:name(p.i)}</strong>
 <span>{p.type===5||title==='Trending Squad'?'@'+name(p.i):journals[p.i][p.type-6]}</span></span>
 <span className="trendToggle" aria-hidden="true">{open?'−':'+'}</span></button>
 {open?renderPost(p):!image&&<Clip i={p.i} playing/>}
 {title==='Trending Squad'&&<Link className="trendSquad" href={squadUrl(squadOf(p.i))}>Visit {p.squad}</Link>}
 </article>})}
 {!picks.length&&<p>No trends yet. <Link href="/explore">Explore Members</Link></p>}
 </section>
}
function FollowSuggestions({followCat}:{followCat:(i:number)=>void}){
return <section className="followPicks">
<h2>Who’s your first follow?</h2>
<p>Follow a cat to see their latest posts here.</p>
{[14,6,9].map(id=><div className="pickRow" key={id}>
<Link href={url(id)}><Portrait small i={id}/><span>{name(id)}<small>{pastimes[id]}</small></span></Link>
<button aria-label={'Follow '+name(id)} onClick={()=>followCat(id)}>Follow</button></div>)}
<Link className="morePicks" href="/explore">Explore All Members</Link>
</section>}
function Discovery({today,signedIn,state,followCat,tales,renderPost,updates}:{today:number,signedIn:boolean,updates:ReactNode,tales:ReactNode,renderPost:(item:typeof posts[number],viewer?:number)=>ReactNode,state:State,followCat:(i:number)=>void}){
const [count,expand]=useState(16)
const [category,choose]=useState('For You'),[current,view]=useState(-1)
const i=memberOfMonth(today,cats.length)
const month=new Date(today).toLocaleDateString('en-US',{timeZone:'America/New_York',month:'long',year:'numeric'})
const following=!!state.flags['f'+i]
const order=[5,12,16,22,1,0,13,23,17,6,3,18,14,2,19,7,15,4,20,24,11,8,25,21,10,9]
const mediaPosts=order.map(i=>posts.find(p=>p.i===i&&(p.type===0||p.type===5))!).filter(p=>!state.flags['removedPost '+p.id])
const gallery=category==='Photos'
const shown=mediaPosts.filter(p=>!hasClip(p.i))
const timeline=posts.filter(p=>(p.type!==2||p.id===24)&&!state.flags['removedPost '+p.id]&&(category!=='Following'||state.flags['f'+p.i]||state.flags['squad:'+squadOf(p.i).id]))
function next(delta:number){view((current+delta+shown.length)%shown.length)}
const selected=shown[current]
useEffect(()=>{if(!selected)return
function key(e:KeyboardEvent){if((e.target as HTMLElement)?.matches?.("input,textarea")||document.querySelector("dialog:last-of-type")?.contains(e.target as Node)===false)return;if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}
window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[current,shown.length])
return <div className="socialHome">{tales}
 <div className="discovery">
 <aside className="sqRail"><Link href="/explore/squads"><h2>Squads</h2></Link>{squads.map(t=><Link key={t.id} href={squadUrl(t)}><Portrait small i={t.ids[0]}/><span>{t.title}<small>{state.flags['squad:'+t.id]?'Following':t.ids.length+' members'}</small></span></Link>)}</aside>
 <section className="browse">
<div className="homeTabs" role="group" aria-label="Home feed">{['For You',signedIn?'Following':'Trending','Photos'].map(label=><button key={label} aria-pressed={category===label} onClick={()=>{view(-1);expand(16);choose(label)}}>{label}</button>)}</div>
{category==='Trending'?<Trends now={today} state={state} renderPost={renderPost}/>:!gallery?<div className="homeStream">{category==='For You'&&updates}{timeline.slice(0,count).map((p,j)=><Fragment key={p.id}>{renderPost(p)}{j===0&&<SponsorBar index={1}/>}</Fragment>)}
{!timeline.length&&(category==='Following'?<FollowSuggestions followCat={followCat}/>:<p>No posts yet.</p>)}
{timeline.length>count&&<FeedEdge key={category+count} advance={()=>expand(count+8)}/>}</div>:<>
<div className="mediaGrid">{shown.map(({id,i},j)=><article key={id}>
<button className="flat previewTile" aria-label={'Open '+name(i)} onClick={()=>view(j)}>
{hasClip(i)?<video autoPlay muted loop playsInline preload="none" src={clipUrl(i,'webm')} poster={art(i)}/>:<img src={art(i)} alt={cats[i].bio.split('.')[0]} loading={j<6?'eager':'lazy'}/>}
{hasClip(i)&&<span>▶  0:06</span>}</button><Link className="photoCredit" href={url(i)}><Portrait small i={i}/><span>@{name(i)}</span></Link>
</article>)}</div><SponsorBar index={1}/>
{!shown.length&&<p>Follow a founder to see their posts here. <Link href="/explore">Find creators</Link></p>}</>}

</section>
<aside className="featured">
<article className="monthlyPick" aria-labelledby="monthly-title">
<div className="monthHead"><small>✦ {month}</small><h2 id="monthly-title">Member of the Month</h2></div>
<Link className="monthPortrait" href={url(i)}><Portrait i={i}/></Link>
<div className="monthCopy">
<Link className="monthName" href={url(i)}>{name(i)}</Link>
<Link className="monthSquad" href={squadUrl(squadOf(i))}>{squadOf(i).title}</Link>
<blockquote>“{cats[i].quote}”</blockquote>
<div className="monthActions"><Link href={url(i)}>View Profile</Link>
<button aria-pressed={following} aria-label={(following?'Following · Unfollow ':'Follow ')+name(i)} onClick={()=>followCat(i)}>{following?'Following':'Follow'}</button></div>
</div><Link className="calendarBack" href="/calendar">View Archive &amp; Birthdays</Link></article>
<Link className="spotlight" href="/explore/clubs/midnight"><img src={art(23)} alt="" loading="lazy"/><span><small>Fan group poll</small><strong>Midnight Patrol</strong>See the story</span></Link></aside>
{selected&&<Modal large close={()=>view(-1)}><div className="screen">{renderPost(selected,-1)}<div className="actions">{shown.length>1&&<><button className="push" onClick={()=>next(-1)}>Previous</button><button onClick={()=>next(1)}>Next</button></>}</div></div></Modal>}
</div></div>}
type CommunityNote={id:string,body:string,published:string,alias:string}
function CommunityStream(){
 const [rows,setRows]=useState<CommunityNote[]>([])
 const [shown,setShown]=useState<string[]|null>(null)
 const [offline,setOffline]=useState(false)
 const [retry,refresh]=useState(0)
 useEffect(()=>{
 let active=true,serial=0,disconnect=()=>{}
 async function sync(){
 const version=++serial
 try{
 const list:CommunityNote[]=await request('/rest/v1/community_posts?select=id,body,alias,published&order=published.desc,id.desc&limit=50',undefined,'')
 if(!active||version!==serial)return
 setRows(list);setShown(ids=>ids??list.map(n=>n.id));setOffline(false)
 }catch{if(active&&version===serial)setOffline(true)}
 }
 void sync()
 const poll=setInterval(sync,60000)
 window.addEventListener('online',sync)
 import('@supabase/realtime-js').then(({RealtimeClient})=>{
 if(!active)return
 const client=new RealtimeClient(process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/^http/,'ws').replace(/\/$/,'')+'/realtime/v1',{params:{apikey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!}})
 disconnect=()=>{void client.disconnect()}
 client.channel('onlycats-public').on('postgres_changes',{event:'*',schema:'public',table:'community_posts'},()=>void sync()).subscribe(status=>{if(status==='SUBSCRIBED')void sync()})
 }).catch(()=>{if(active)setOffline(true)})
 return()=>{active=false;disconnect();clearInterval(poll);window.removeEventListener('online',sync)}
 },[retry])
 const pending=rows.filter(r=>!shown?.includes(r.id)).length
 const [limit,more]=useState(4)
 const visible=rows.filter(r=>shown?.includes(r.id))
 return <>{offline&&<button onClick={()=>refresh(retry+1)}>Refresh community posts</button>}
 {pending>0&&<button className="primary newPosts" onClick={()=>setShown(rows.map(r=>r.id))}>{pending} new {pending===1?'post':'posts'}</button>}
 {visible.slice(0,limit).map(r=><article key={r.id} className="card dailyNote"><strong>{r.alias}</strong><small>{new Date(r.published).toLocaleString()}</small><p>{r.body}</p></article>)}
 {visible.length>limit&&<FeedEdge key={limit} advance={()=>more(limit+6)}/>}</>
}
type QueueItem={id:string,body:string,status:string}
function CommunityDesk({review=false}:{review?:boolean}){
 const [rows,setRows]=useState<QueueItem[]>([])
 const [members,setMembers]=useState<{email:string}[]>([])
 const [message,notify]=useState('Loading…')
 const [busy,lock]=useState(false)
 const key=useRef('')
 async function load(){
 try{
 const data=await request('/rest/v1/rpc/'+(review?'review_queue':'my_notes'),{})
 if(review)setMembers(await request('/rest/v1/rpc/pending_members',{}))
 setRows(data);notify('')
 }catch{notify(review?'Moderator access unavailable.':'Posts unavailable. Try again.')}
 }
 useEffect(()=>{void load()},[review])
 async function act(method:string,args:Record<string,string>,form?:HTMLFormElement){
 if(busy)return
 lock(true)
 try{await request('/rest/v1/rpc/'+method,args);if(form){form.reset();key.current=''}await load()}
 catch{notify('Could not save. Check permissions or limits and retry.')}
 finally{lock(false)}
 }
 return <section className="card">
 {review?<><h2>Membership applications</h2>{members.map(m=><div className="actions" key={m.email}><strong>{m.email}</strong>{['approved','declined'].map(choice=><button key={choice} disabled={busy} onClick={()=>{if(confirm('Mark '+m.email+' as '+choice+'?'))void act('decide_member',{address:m.email,choice})}}>{choice==='approved'?'Approve':'Decline'}</button>)}</div>)}<h2>Post review</h2></>:
 <><h2>Share a cat update</h2><p>Text only. A moderator reviews each post before it appears publicly under a member alias. Leave out personal details.</p>
 <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget,note=String(new FormData(form).get('note')).trim();if(note)void act('submit_note',{note,request_key:key.current ||= crypto.randomUUID()},form)}}>
 <textarea required maxLength={500} aria-label="Cat update" name="note" onChange={()=>key.current=''} placeholder="What did your cat get up to today?"/>
 <button disabled={busy} className="primary">Submit for review</button></form></>}
 <p role="status">{message||(!rows.length&&!members.length?'No posts or requests yet.':'')}</p>
 {rows.map(r=><article className="card" key={r.id}><small>{r.status}</small><p>{r.body}</p>
 {review&&<div className="actions">{(r.status==='pending'?['approved','removed']:['removed']).map(decision=><button disabled={busy} key={decision} onClick={()=>{const reason=prompt('Reason for review')?.trim();if(reason)void act('review_note',{target:r.id,decision,reason})}}>{decision==='approved'?'Approve':'Remove'}</button>)}</div>}</article>)}
 <button onClick={()=>void load()}>Refresh</button></section>
}

function LatestPhotos({photos,now,author}:{photos:Photo[],now:number,author:string}){
 const router=useRouter()
 const active=photos.filter(p=>!p.draft&&p.date<=now).sort((a,b)=>b.date-a.date)
 const [shown,reveal]=useState(()=>active.map(p=>p.id))
 const count=active.filter(p=>!shown.includes(p.id)).length
 const dashboard=()=>router.push('/dashboard')
 return <>{count>0&&<button className="primary newPosts" onClick={()=>reveal(active.map(p=>p.id))}>{count} new {count===1?'post':'posts'}</button>}
 {active.filter(p=>shown.includes(p.id)).map(p=><div key={p.id}><Link href="/dashboard">@{author} · Your post</Link><PhotoCard photo={p} edit={dashboard} pin={dashboard} remove={dashboard}/></div>)}</>
}
function PhotoCard({photo,edit,remove,pin}:{photo:Photo,edit:(p:Photo,img:string)=>void,remove:()=>void,pin:()=>void}){
const [src,set]=useState('')
useEffect(()=>{media(photo.id).then(set).catch(()=>set(''))},[photo])
return <article className="card">{src?<img className="photo" src={src} alt={photo.alt}/>:<p>Image unavailable</p>}<p className="photoCaption">{photo.caption}</p><small>{photo.tier} · {photo.draft?'Draft':photo.date>Date.now()?new Date(photo.date).toLocaleString():'Published locally'}</small>{usePathname()==='/dashboard'&&<div className="actions"><button onClick={()=>edit(photo,src)}>Edit</button><button onClick={pin}>{photo.pin?'Unpin':'Pin'}</button><button onClick={remove}>Delete</button></div>}</article>}
// A reload creates a fresh document. Route changes can remount App in the same one.
let introHandled=false
function reloadWithoutIntro(){
 sessionStorage.ocInternalReload='yes'
 location.reload()
}
export default function App(){
const path=usePathname(),router=useRouter(),[,page,arg]=path.split('/'),cat=cats.findIndex(c=>c.name.toLowerCase()===arg?.toLowerCase())
const [gate,setGate]=useState(false)
const [album,openAlbum]=useState<{i:number,j:number}|null>(null)
useEffect(()=>{setGate(false);openAlbum(null)},[path])
useEffect(()=>{
 if(!album||album.j===3)return
 function key(e:KeyboardEvent){if(e.key==='ArrowLeft')browse(-1);if(e.key==='ArrowRight')browse(1)}
 window.addEventListener('keydown',key)
 return()=>window.removeEventListener('keydown',key)
},[album])
const [intro,setIntro]=useState<boolean|null>(null)
const [panel,setPanel]=useState(false),[onlyUnread,filterAlerts]=useState(false)
useEffect(()=>{setPanel(false);filterAlerts(false)},[path])
const [homeVersion,refreshHome]=useState(0)
useEffect(()=>{
 const nav=window.performance?.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming|undefined
 const reload=nav?nav.type==='reload':window.performance?.navigation?.type===1
 const internal=sessionStorage.ocInternalReload==='yes'
 delete sessionStorage.ocInternalReload
 const play=!introHandled&&!internal&&(reload||sessionStorage.ocIntroDone!=='yes')
 if(!play)introHandled=true
 setIntro(play)
},[])
const finish=useCallback(()=>{introHandled=true;sessionStorage.ocIntroDone='yes';setIntro(false)},[])
const [s,set]=useState(fresh),[ready,loaded]=useState(false),[error,fail]=useState(''),[toast,say]=useState(''),[now,tick]=useState(0)
const [groupFilter,setGroupFilter]=useState('All groups')
const [query,search]=useState(''),[filter,topic]=useState('All'),[tab,select]=useState('All'),[limit,more]=useState(6),[view,show]=useState(-1)
const [plan,offer]=useState(-1),[charge,ask]=useState<{key:string,n:number,title:string}|null>(null)
const [editing,edit]=useState<Photo|null>(null),[preview,previewImage]=useState(''),[days,period]=useState(7)
const busy=useRef(false),touch=useRef(0)
const idx=view,flags=s.flags
const [intake,setIntake]=useState<'loading'|'open'|'paused'|'error'>('loading')
const [applied,submitted]=useState(false)
useEffect(()=>{
 submitted(false)
 if(!connected){
  setIntake(localStorage.ocApplicationsPaused==='yes'?'paused':'open')
  return
 }
 if(path!=='/signup')return
 let active=true
 setIntake('loading')
 request('/rest/v1/rpc/application_deadline',{}).then(value=>{
  if(active)setIntake(value==='infinity'||Date.parse(value)>Date.now()?'open':'paused')
 }).catch(()=>{if(active)setIntake('error')})
 return ()=>{active=false}
},[path])
const [canReview,setCanReview]=useState(false)
async function init(){
try{if(missing)throw Error('Connected mode requires Supabase URL and anonymous key.')
if(connected&&location.hash.includes('access_token=')){const token=new URLSearchParams(location.hash.slice(1)).get('access_token')!;sessionStorage.uid=(await request('/auth/v1/user',undefined,token)).id;sessionStorage.token=token;history.replaceState(null,'',path)}
const authenticated=connected?!!sessionStorage.token:!!sessionStorage.ocUser
if(connected&&authenticated){
const account=await request('/auth/v1/user')
setCanReview(account.app_metadata?.role==='moderator')
}
let state=authenticated?await reward('visit',0,Date.now()):await read();if(!connected&&!localStorage[stateKey()])await write(state);set(state);tick(Date.now());loaded(true);fail('')}catch(e){fail(String(e))}}
const lastDay=useRef(Math.floor(Date.now()/day))
useEffect(()=>{if(now&&lastDay.current!==Math.floor(now/day)){lastDay.current=Math.floor(now/day);void init()}},[now])
useEffect(()=>{init();const timer=setInterval(()=>tick(Date.now()),1000);window.addEventListener('storage',init);window.addEventListener('online',init);if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});return()=>{clearInterval(timer);window.removeEventListener('storage',init);window.removeEventListener('online',init)}},[])
useEffect(()=>{select(path.endsWith('/photos')?'Photos':page==='cat'&&cat>=0&&cat<12&&path.toLowerCase().endsWith('/members')?'The Cat Vault':'All');setGroupFilter('All groups');more(6);show(-1);offer(-1);ask(null)},[path])
useEffect(()=>{if(toast){const t=setTimeout(()=>say(''),3200);return()=>clearTimeout(t)}},[toast])
async function save(next:State,msg=''){
if(connected&&!sessionStorage.token){router.push('/signin?next='+encodeURIComponent(path));return}
if(connected&&(next.comments!==s.comments||next.reports!==s.reports||next.tiers!==s.tiers||next.photos!==s.photos||next.mail!==s.mail)){say('Unavailable until connected moderation and spending are enabled.');return}
try{await write(next);set(next);if(msg)say(msg)}catch{say('Could not save. Please retry.')}}
const flip=(k:string)=>!signedIn&&!/^c[0-9]+$/.test(k)?offer(0):!signedIn?set({...s,flags:{...flags,[k]:!flags[k]}}):save({...s,flags:{...flags,[k]:!flags[k]}})
function report(target:string){let reason=prompt('Report '+target+' — what happened?');if(reason?.trim())save({...s,reports:[...s.reports,target+' · '+reason]},'Report submitted')}
function move(n:number){const i=(idx+n+cats.length)%cats.length;show(i)}
const close=()=>show(-1)
useEffect(()=>{if(idx<0)return;const key=(e:KeyboardEvent)=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}
window.addEventListener('keydown',key)
return()=>window.removeEventListener('keydown',key)},[idx])
if(error)return <main>{error} <button onClick={init}>Retry</button>{connected&&<button onClick={()=>{sessionStorage.clear();sessionStorage.ocIntroDone='yes';location.assign('/signin')}}>Sign out</button>}</main>
if(intro===null)return null
if(intro)return <Intro finish={finish}/>
if(!ready)return <main aria-busy="true"><div className="card h-96 animate-pulse">Loading OnlyCats…</div></main>
const icons=['M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0','M3 3h18v18H3zM6 12h12M12 6v12','M3 5h18v14H3zM3 6l9 7 9-7','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4Z','M5 3h14v18l-7-5-7 5Z','M3 6h18v14H3ZM7 3h10M3 11h18','M4 17h16l-2-4V9a6 6 0 1 0-12 0v4ZM10 20q2 3 4 0','M3 6h12v12H3ZM15 10l6-3v10l-6-3','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6ZM8 12l3 3 5-6']
const signedIn=connected?sessionStorageSafe():offlineCopy&&!!sessionStorage.ocUser
const updates=<>{connected?<CommunityStream/>:signedIn?<LatestPhotos key={stateKey()} photos={s.photos} author={s.name} now={now}/>:null}</>
const round=groupPeriod(now).date
const historyDays=Array.from({length:30},(_,j)=>round-1-j).filter(d=>d>=pollLaunch)
const myResults=historyDays.filter(d=>storyChoice(flags,pollGroup(d),d)!==null)
const resultPath=(d:number)=>'/explore/clubs/results/'+d
const storyDate=(d:number)=>new Date(d*day).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})
const events=['Likes','Follows','Comments','Treats','Messages','Club stories']
const alertText=['liked your post','started following you','commented on your photo','sent you a treat','sent a message request','shared a new club story']
const alerts=!signedIn?[]:[
 ...myResults.filter(()=>!flags['offClub stories']).map(d=>({key:'seenPoll'+d,href:resultPath(d),i:groups[pollGroup(d)].cast[0],title:'Story result · '+groups[pollGroup(d)].episodes[d%2][0],detail:storyDate(d)})),
 ...(connected?[]:events.flatMap((x,j)=>{
 if(flags['off'+x]||j===4&&(flags.mute||flags.block||flags.accept))return []
 const i=j===4?6:j
 return [{key:'read'+x,href:j===4?'/messages':url(i),i,title:name(i)+' '+alertText[j],detail:x}]
 }))
]
const unread=alerts.filter(a=>!flags[a.key]).length
const activeNav=(href:string)=>path===href||(href==='/explore'&&((page==='explore'&&arg!=='clubs')||page==='cat'))
const navigation=links.map(([href,label],j)=><Link aria-label={j===7?(signedIn?'Notifications, '+unread+' unread':'Notifications'):undefined} className={activeNav(href)?'on':''} aria-current={activeNav(href)?'page':undefined} href={href} key={href}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={icons[j]}/></svg><span>{label}</span>{j===7&&unread>0&&<b className="alertCount" aria-hidden="true">{unread}</b>}</Link>)
const navItems=<>{(signedIn?[0,4,2,3]:[0,7,4]).map(j=>navigation[j])}<Link href="/explore/clubs" className={page==='playroom'||page==='explore'&&arg==='clubs'?'on':''} aria-current={page==='playroom'||page==='explore'&&arg==='clubs'?'page':undefined}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round"><path d="M8 3h13v13H8zM4 8H2v13h13v-2M11 9.5h7m-3.5-3.5v7"/></svg>Fan Groups</Link></>
function rail(){return <nav aria-label="Creator network" className="rail">{(signedIn?[0,7,2,5,6,4,3]:[0,4]).map(j=>navigation[j])}<Link className="primary compose" href={signedIn?"/dashboard":"/signup"}>＋ New post</Link></nav>}
function suggestions(){return <aside><div className="card founderList"><h3>Founders <small>12</small></h3>{ids.slice(0,12).map(j=><Link className={cat===j?'on':''} key={j} href={url(j)}><Portrait i={j} small/>{name(j)}</Link>)}</div><div className="card"><h3>More creators</h3>{[12,13,14,15].filter(i=>!flags['f'+i]&&i!==cat).slice(0,3).map(i=><div className="suggestion" key={i}><Link href={url(i)}><Portrait i={i} small/><span>{name(i)}<small>{cats[i].topic}</small></span></Link>{follow(i)}</div>)}<Link href="/explore">All creators</Link></div></aside>}
function follow(i:number){return <button className={flags['f'+i]?'on':'primary'} onClick={()=>flip('f'+i)}>{flags['f'+i]?'Following':'+ Follow'}</button>}
function author(i:number){return <Link className="row" href={url(i)}><Portrait i={i} small/>{name(i)} {i<12&&badge}</Link>}
function tiles(ids:number[]){return <div className="gridcats">{ids.map(i=><Link className="card tile" key={i} href={url(i)}><Portrait i={i}/><h3>{name(i)} {i<12&&badge}</h3><small style={{color:squadOf(i).color}}>{squadOf(i).title}</small></Link>)}</div>}
const ids=cats.map((_,i)=>i)
const edition=Math.floor(now/day)
const tales=<div className="storyShelf" aria-label="Today’s short films">{ids.slice(12,16).map(i=><Link key={i} href={filmLink(i)} aria-label={'Play '+filmTitles[i-12]+' by '+name(i)}>
<img src={art(i)} alt="" loading="eager"/><span className="storyPlay" aria-hidden="true">{sessionStorage['taleDone'+i]?'✓':<svg width="14" height="14" viewBox="0 0 16 16"><path fill="currentColor" d="M4 2L14 8 4 14Z"/></svg>}</span>
<span className="storyCopy">{i===12&&<span className="filmLabel">In the spotlight</span>}<small>@{name(i)}</small><strong>{i===14?'Pancake Tower':filmTitles[i-12]}</strong></span></Link>)}</div>
const today=calendar(now)
async function complete(kind:Reward,answer:number){
 if(!signedIn){router.push('/signup');return}
 if(busy.current)return
 if(kind==='challenge'&&answer!==today.target){say('Another whisker! Try again.');return}
 busy.current=true
 try{
  const time=Date.now(),key=rewardKey(kind,time)
  if(key!==rewardKey(kind,now)){tick(time);say('A new round just started.');return}
  const next=await reward(kind,answer,time)
  set(next)
  if(next.balance>s.balance)say(titles[kind]+' · +'+awards[kind]+' Catnip Credits')
 }catch{say('Could not save your reward. Try again.')}finally{busy.current=false}
}
function poll(i:number){
 const weekly=i===12,kind=weekly?'loaf':'poll',chosen=s.votes[rewardKey(kind,now)]
 const options=weekly?today.nominees.map(name):today.answers
 const end=(weekly?(today.week+1)*7-3:today.date+1)*day
 return <div className="card rewardCard"><small>{titles[kind]} · {chosen!==undefined?'Earned ':''}+2 credits</small><h3>{weekly?'Who tucked their paws best this week?':today.question}</h3><div className="actions">{options.map((x,j)=><button key={x} disabled={chosen!==undefined} onClick={()=>complete(kind,j)}>{x} {chosen===String(j)?'✓':''} {chosen!==undefined?23+j+(String(j)===chosen?1:0):''}</button>)}</div><small>Closes {new Date(end).toLocaleString()}</small></div>
}
function rewardPanel(){
 const done=s.votes[rewardKey('challenge',now)]!==undefined
 return <><section className="card"><h2>Daily purr</h2><p>{s.votes[rewardKey('visit',now)]!==undefined?'You earned 10 credits for coming back today.':'Your first 10 credits are in. Come back tomorrow for 10 more.'}</p><small>New activities at midnight UTC. Credits have no cash value.</small></section>
 <div className="card rewardCard"><small>Guess the cat · {done?'Earned ':''}+3 credits</small><h3>{done?name(today.target)+' is right!':'Whose whiskers are these?'}</h3><img className="mysteryCat" src={art(today.target)} alt={cats[today.target].bio.split('.')[0]}/><div className="actions">{today.choices.map(i=><button key={i} disabled={done} onClick={()=>complete('challenge',i)}>{name(i)} {done&&i===today.target?'✓':''}</button>)}</div></div>
 {poll(0)}{poll(12)}</>
}
function stamp(p:typeof posts[number]){
 if(p.id>=230)return s.epoch-(p.id-229)*3600000
 return s.epoch-(p.type>=6?(p.type-5)*day*3+p.i*60000:posts.findIndex(x=>x.id===p.id)*3600000)
}
function photo(i:number,j:number){
 return j===2?{src:art(i),alt:cats[i].alt||name(i),caption:captions[i]}:j===3?{src:cover(i),alt:name(i)+'’s favorite place',caption:name(i)+' · '+pastimes[i]}:{...gallery[i][j],caption:journals[i][j*2]}
}
function picture(i:number,j:number,cls:string){
 const img=photo(i,j)
 return <button key={j} className={'flat '+cls} aria-label={'Enlarge '+img.alt} onClick={()=>openAlbum({i,j})}><img src={img.src} loading="lazy" alt={img.alt}/></button>
}
function browse(dir:number){
 if(album)openAlbum({i:album.i,j:(album.j+dir+3)%3})
}
function toggleThread(id:number){
 if(!signedIn&&!flags['c'+id]){
 const seen=(sessionStorage.ocCommentPreview||'').split(',').filter(Boolean)
 if(!seen.includes(String(id))){
 if(seen.length>=2){setGate(true);return}
 sessionStorage.ocCommentPreview=[...seen,id].join(',')
 }
 }
 flip('c'+id)
}
function post({id,i,type}:typeof posts[number],viewer?:number){
const locked=type===3&&!(s.tiers[name(i)]>=10)||type===4&&!s.tiers['Post '+id],cap=id>=230?filmCaption(i):type===10?dispatches[i]:type>=6?journals[i][type-6]:[captions[i],cats[i].quote,'Help me pick a case.',extras[i],mystery[i],captions[i]][type]
const remarks=id===230?['May I apply for the tasting team?','Bring your own crumbs.']:id===231?['I saw a blue beak by the fence.','I’ll add that to the case file.']:type>=6?threads[i].slice((type-6)*2,(type-6)*2+2):type===0||type===5?[replies[i],thanks[i]]:type===2?
 [today.answers[i%today.answers.length]+' gets my paw vote!','I’m keeping an eye on the results. 👀']:
 type===4?['I’m adding this to my case notes. 🔎','Keep an eye on the kitchen door.']:
 type===3?[replies[i],thanks[i]]:[quoteReplies[i],'I stand by every meow.']
const participants=[(i+1+id%9)%cats.length,i,(i+10+id%10)%cats.length,(i+20)%cats.length,(i+22)%cats.length]
const hearts=['😻','🐾','🫶','❤️','✨','🥹','😹','💛','👏','😍','🐱','💖','😸','🌟','💕','🙌']
const aside=id>=230?null:type>=6?sideComments[i][type-5]:type===0||type===5?sideComments[i][0]:null
const chatter=locked?[]:[remarks[0],remarks[1]+(aside&&id%2?' '+hearts[(id+6)%16]:''),hearts[id%16]+(id%3?'':' '+hearts[(id+4)%16]),...(aside?[aside]:[])]
if(aside&&id%3===1)chatter.push(hearts[(id+9)%16])
const comments=[...chatter.map((body,k)=>({author:participants[k],body})),...(s.comments[id]||[]).map(body=>({author:-1,body:body.replace(/^You: /,'')}))]
const likes=128+(id*7919+i*113)%3857+Number(!!flags['l'+id])
return <article className="card streamPost" key={id} id={'post'+id}><div className="byline">{author(i)}<button className="join" onClick={()=>offer(i)}>{s.tiers[name(i)]?'My club':'Join club'}</button></div><time>{new Date(stamp({id,i,type})).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</time>
{locked?<div className="quote"><p>{type===3?'Club story · '+name(i)+'’s day off':'Bonus chapter · The missing tuna'}</p>{type===3?<button onClick={()=>offer(i)}>Kitten Club · 10 credits</button>:<button onClick={()=>ask({key:'Post '+id,n:3,title:'Keep this bonus chapter'})}>Unlock · 3 credits</button>}</div>:<>{(type===6||type===8)&&picture(i,(type-6)/2,"journalPhoto")}{type===1?<div className="quote">“{cap}”</div>:type!==0&&type!==5&&<p className={type>=6?'journalBody':undefined}>{cap}</p>}{type===0&&viewer===-1&&<Portrait i={i}/>}{type===0&&viewer!==-1&&<button className="flat w-full" aria-label="View photo" onClick={()=>show(i)}><Portrait i={i}/></button>}{type===2&&poll(i)}{type===5&&<Clip i={i} playing={viewer===-1}/>}{(type===0||type===5)&&<p className="photoCaption">{cap}</p>}{i===5&&type===0&&<SnackDesk/>}</>}
<div className="postTotals"><span aria-hidden="true">♥</span> {likes.toLocaleString("en-US")} Likes</div><div className="actions postTools">{[['l','♡ Like','♥ Liked'],['c','Comments '+comments.length,'Hide comments'],['s','Save','Saved ✓']].map(([k,a,b])=><button key={k} aria-pressed={!!flags[k+id]} className={flags[k+id]?'on':''} onClick={()=>k==="c"?toggleThread(id):flip(k+id)}>{flags[k+id]?b:a}</button>)}<button disabled={!!s.tiers['Treat '+id]} onClick={()=>ask({key:'Treat '+id,n:1,title:'Send a treat to '+name(i)})}>{s.tiers['Treat '+id]?'Treat sent':'Treat · 1'}</button><button onClick={()=>report('Post '+id)}>Report</button></div>
{flags['c'+id]&&<><div className="thread">{comments.map(({author,body},j)=><div key={j} className={author===i?"reply":""}>{author>=0&&<Link href={url(author)}><img src={avatar(author)} alt={name(author)} loading="lazy"/></Link>}<div>{author>=0?<Link href={url(author)}>{name(author)}</Link>:<strong>You</strong>}<p>{body}</p></div></div>)}</div>{signedIn?<form onSubmit={e=>{e.preventDefault();const input=e.currentTarget.elements.namedItem('comment') as HTMLInputElement;if(input.value.trim())save({...s,comments:{...s.comments,[id]:[...(s.comments[id]||[]),'You: '+input.value.trim()]}});input.value=''}}><input name="comment" aria-label="Comment" required maxLength={400} placeholder="Add a comment"/><button>Comment</button></form>:<Link className="btn" href="/signin">Sign in to comment</Link>}</>}</article>}
function tabs(options:string[]){return <div className="actions">{options.map((x,j)=><button key={x} className={tab===x||!j&&tab==='All'?'on':''} onClick={()=>{select(x);more(6)}}>{x}</button>)}</div>}
function mobileFounders(){return <details className="foldFounders"><summary>Founders · 12</summary><div className="strip">{ids.slice(0,12).map(i=><Link key={i} href={url(i)}><Portrait i={i} small/>{name(i)}</Link>)}</div></details>}
function feed(){
if(page==='feed'&&!signedIn)return <Discovery signedIn={false} today={now} updates={updates} tales={<Premiere/>} renderPost={post} state={s} followCat={i=>flip('f'+i)}/>
const list=(page==='saved'?[...specials,...archive]:posts).filter(p=>(page==='saved'||p.type!==2||p.id===24)&&!flags['removedPost '+p.id]&&(page==='saved'?flags['s'+p.id]:tab==='My clubs'?!!s.tiers[name(p.i)]:tab!=='Following'||flags['f'+p.i]||flags['squad:'+squadOf(p.i).id]))
return <div className="layout">{rail()}<section>{mobileFounders()}<div onTouchStart={e=>touch.current=scrollY===0?e.touches[0].clientY:9999} onTouchEnd={e=>{if(e.changedTouches[0].clientY-touch.current>100)init()}}><button className="float-right" onClick={()=>{init();say('Refreshed')}}>↻ Refresh</button><h1>{page==='saved'?'Saved':'Feed'}</h1>{page==='feed'&&<><div className="feedTabs">{tabs(signedIn?['For You','Following','My clubs']:['For You','Trending','Photos'])}</div><Link className="card block" href="/dashboard">＋ Share your cat’s latest adventure</Link>{tales}{!['Following','My clubs'].includes(tab)&&poll(12)}</>}
{page==='feed'&&!['Following','My clubs'].includes(tab)&&updates}{!list.length&&page==='feed'&&tab==='Following'?<FollowSuggestions followCat={i=>flip('f'+i)}/>:!list.length&&<p>{page==='saved'?'Save a post to find it here.':tab==='My clubs'?'Join a cat’s club to see their posts here.':'Follow cats to fill your feed.'} <Link href="/explore">Explore cats</Link></p>}
{list.slice(0,limit).map((p,j)=><Fragment key={p.id}>{post(p)}</Fragment>)}{list.length>limit&&<FeedEdge key={tab+limit} advance={()=>more(limit+6)}/>}</div></section>{suggestions()}</div>}
function squadPage(){
 const team=squads.find(t=>squadUrl(t)===path.replace(/\/photos$/,''))
 if(!team)return <><Link href="/explore">Meet The Members</Link><h1>Squads</h1>
 <div className="squadGrid">{squads.map(t=><Link key={t.id} className="card squadTile" href={squadUrl(t)} style={{borderTopColor:t.color}}><SquadFaces ids={t.ids}/><h2>{t.title}</h2><p>{t.line}</p><small>{t.ids.length} members {flags['squad:'+t.id]?' · Following':''}</small></Link>)}</div></>
 const key='squad:'+team.id
 const ny=new Date(now).toLocaleDateString('en-US',{timeZone:'America/New_York'})
 const seed=ny.split('').reduce((a,x)=>a*31+x.charCodeAt(0),0)>>>0
 const target=team.ids[seed%team.ids.length],challenge='guess:'+team.id
 const solved=flags[challenge+ny]
 const list=posts.filter(p=>team.ids.includes(p.i)&&p.type!==2&&!flags['removedPost '+p.id])
 return <section className="squadPage"><nav className="squadPicker" aria-label="Choose a squad"><Link href="/explore/squads">All Squads</Link>{squads.map(t=><Link key={t.id} href={squadUrl(t)} aria-current={team.id===t.id?'page':undefined}>{t.title}</Link>)}</nav>
 <div className="card sqBanner" style={{borderTopColor:team.color}}><div><h1>{team.title}</h1><p>{team.line}</p></div><button className={flags[key]?'on':'primary'} onClick={()=>flip(key)}>{flags[key]?'Following squad':'Follow squad'}</button></div>
 <div className="feedTabs">{tabs(['Posts','Members','Photos','Daily quiz'])}</div>
 {tab==='Daily quiz'?<section className="card squadQuiz"><small>Daily squad quiz · New York time</small><h2>Who’s known for this?</h2><p>{pastimes[target]}</p>
 {solved?<Link href={url(target)}>Correct! @{name(target)} · Squad star earned ★</Link>:<div className="actions">{team.ids.map(id=><button key={id} onClick={()=>{
 if(!signedIn)return router.push('/signin')
 if(id!==target)return say('Try another squadmate')
 const next={...flags};for(const k of Object.keys(next))if(k.startsWith(challenge))delete next[k]
 save({...s,flags:{...next,[challenge+ny]:true}},'Squad star earned')
 }}>{name(id)}</button>)}</div>}<p>{squads.filter(t=>flags['guess:'+t.id+ny]).length} of {squads.length} squad stars today</p></section>:
 tab==='Members'?tiles(team.ids):tab==='Photos'?<div className="sqPhotos">{team.ids.map(id=><button key={id} className="flat" onClick={()=>show(id)}><Portrait i={id}/><strong>{name(id)}</strong><span>{captions[id]}</span></button>)}</div>:
 <div className="memberColumns"><aside className="card"><h2>Squadmates</h2>{team.ids.map(id=><div key={id} className="sqRow">{author(id)}</div>)}</aside><section>{list.slice(0,limit).map(p=>post(p))}{list.length>limit&&<FeedEdge key={limit} advance={()=>more(limit+6)}/>}</section></div>}</section>
}
function profile(i:number){
const canSeeMembers=signedIn&&i<12
const clubView=canSeeMembers&&tab==='The Cat Vault'
if(!signedIn&&path.toLowerCase().endsWith('/members'))return <Join watching={false}/>
const birthday=birthdayList(now,birthdays).find(x=>x.i===i)!
const team=squadOf(i),mates=team.ids.filter(id=>id!==i)

const c=cats[i],tier=s.tiers[name(i)]||0,g=groups[clubOf(i)]
const about=<section className="card memberBio"><h2>About {c.name}</h2><p>{c.bio}</p><Link className="birthdayLink" href="/calendar">{birthday.left?'Birthday · '+calendarLabel(birthday.next*day):'Happy Birthday, '+c.name+'!'}</Link><p>{c.traits.split(' ').join(' · ')}</p><small>Favorite pastime</small><p>{pastimes[i]}</p><Link href="/explore/clubs">{g.title}</Link></section>
const friends=<><section className="card"><h2>Squadmates</h2><div className="memberFriends">{mates.map(id=><Link key={id} href={url(id)}><Portrait i={id}/>{name(id)}</Link>)}</div><Link className="sqMore" href={squadUrl(team)}>Visit {team.title}</Link></section><section className="card"><h2>Club friends</h2><div className="memberFriends">{g.cast.filter(id=>!team.ids.includes(id)).slice(0,6).map(id=><Link key={id} href={url(id)}><Portrait i={id}/>{name(id)}</Link>)}</div></section></>
const timeline=archive.filter(p=>p.i===i&&p.type!==1&&p.type!==2&&!flags['removedPost '+p.id]&&(clubView?p.type===3||p.type===4:p.type!==3&&p.type!==4))
.sort((a,b)=>stamp(b)-stamp(a))
return <div className="memberPage">
<section className="memberHero">
<button className="flat memberCover" aria-label={'Open cover of '+c.name} onClick={()=>openAlbum({i,j:3})}><img className="sceneCover" src={cover(i)} alt=""/><span className="coverLabel">{team.title}</span></button>
<div className="memberIdentity">
<button className="flat memberAvatar" aria-label={'Open profile photo of '+c.name} onClick={()=>show(i)}><Portrait i={i} small/></button>
<div>{memberOfMonth(now,cats.length)===i&&<span className="monthBadge">✦ Member of the Month</span>}<h1>{name(i)} {i<12&&badge}</h1><small>@{name(i)} · Age {c.age} · {i<12?'Founder':'Member'}</small>
<p><strong>{(12400+i*3000+Number(!!flags['f'+i])).toLocaleString('en-US')}</strong> followers · <strong>{304+i*71+Number(!!tier)}</strong> club members</p><Link className="sqLink" href={squadUrl(team)} style={{color:team.color}}><SquadFaces ids={mates}/>{team.title}</Link></div>
<div className="memberActions">{taleAuthors.includes(i)&&<Link className="btn primary" href={talePath(i,round)}>Watch Tale</Link>}{follow(i)}<button onClick={()=>offer(i)}>{tier?'My club':'Join club'}</button><button onClick={()=>report(name(i))}>Report</button></div>
</div>
<div className="feedTabs">{tabs(['Timeline','About','Photos','Videos',...(canSeeMembers?['The Cat Vault']:[])])}</div>
</section>
{tab==='About'?<div className="memberColumns"><aside>{about}{friends}</aside>{clubPanel(clubOf(i))}</div>:
<div className={'memberColumns '+(tab==='All'||tab==='Timeline'?'':'viewGallery')}>
<aside>{about}<section className="card profileAlbum"><h2>Photos</h2><div className="photoTiles">{[0,1,2].map(j=>picture(i,j,'tile'))}</div><Link href={squadUrl(team)+'/photos'}><SquadFaces ids={mates}/>Squad album</Link></section>{friends}</aside><section>
{tab==='Videos'?(hasClip(i)||specials.some(p=>p.i===i)?<Clip key={i} i={i}/>:<div className="card"><p>No videos yet.</p><button onClick={()=>select('Photos')}>See photos</button></div>):
tab==='Photos'?<div className="photoList">{[0,1,2].map(j=><figure key={j} className="card">{picture(i,j,'journalPhoto')}<figcaption className="photoCaption">{photo(i,j).caption}</figcaption></figure>)}</div>:
<>{clubView?<p>Club stories and bonus posts from {c.name}.</p>:<div className="card memberPin"><small>Favorite Quote</small><p>“{c.quote}”</p></div>}
{timeline.length?timeline.map(p=>post(p)):<p>No club stories yet.</p>}
</>}
</section></div>}
</div>}
function dashboard(){
const rows=Array.from({length:days},(_,j)=>[j+1,32+j*3,j%4,5+j,1+j%6])
return <><h1>Creator studio</h1>{connected?<CommunityDesk/>:<><p>Photos stay on this device in IndexedDB. Only share cat photos.</p><form className="card" key={editing?.id||'new'} onSubmit={async e=>{
e.preventDefault();let f=e.currentTarget,fd=new FormData(f),val=(k:string)=>String(fd.get(k)||'').trim(),handle=val('handle')
if(cats.some(c=>c.name.toLowerCase()===handle.toLowerCase()))return say('Founder names are reserved')
if(!preview||!val('caption')||!val('alt'))return say('Add a photo, caption and description')
let photo={id:editing?.id||crypto.randomUUID(),caption:val('caption'),alt:val('alt'),tier:val('tier'),date:Date.parse(val('date'))||Date.now(),draft:(e.nativeEvent as SubmitEvent).submitter?.id==='draft',pin:editing?.pin||false}
try{await media(photo.id,preview);await save({...s,name:handle,photos:[photo,...s.photos.filter(p=>p.id!==photo.id)]},photo.draft?'Draft saved':'Saved locally');f.reset();previewImage('');edit(null)}catch{say('Storage unavailable. Retry with a smaller file.')}}}>
<label>Cat handle <input name="handle" required pattern="[a-zA-Z0-9_]{2,24}" defaultValue={s.name}/></label><input aria-label="Cat photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{let f=e.target.files?.[0];if(!f)return;previewImage('');if(f.size>5000000||!['image/png','image/jpeg','image/webp'].includes(f.type))return say('Use a PNG, JPEG or WebP under 5 MB');try{let img=await createImageBitmap(f);img.close();let r=new FileReader();r.onload=()=>previewImage(String(r.result));r.readAsDataURL(f)}catch{say('Invalid photo')}}}/>
{preview&&<img className="max-h-80" src={preview} alt="Preview"/>}<input aria-label="Caption" placeholder="Caption" required name="caption" defaultValue={editing?.caption}/><input required aria-label="Alt text" name="alt" placeholder="Alt text" defaultValue={editing?.alt}/><select name="tier" aria-label="Access" defaultValue={editing?.tier}>{[...plans,'Single post · 3 credits'].map(x=><option key={x}>{x}</option>)}</select><label>Schedule locally <input type="datetime-local" name="date"/></label><button id="publish" className="primary">{editing?'Save changes':'Publish photo'}</button><button id="draft">Save draft</button></form>
<h2>{s.name||'Your gallery'}</h2><p>{s.photos.length} posts · 0 followers · 0 treats</p>{[...s.photos].sort((a,b)=>Number(b.pin)-Number(a.pin)).map(p=><PhotoCard key={p.id} photo={p} edit={(p,img)=>{edit(p);previewImage(img);scrollTo(0,0)}} pin={()=>save({...s,photos:s.photos.map(x=>x===p?{...p,pin:!p.pin}:x)})} remove={()=>{if(confirm('Delete photo?')){media(p.id,'');save({...s,photos:s.photos.filter(x=>x!==p)})}}}/>)}</>}
<h2>Catistics</h2><p>Activity · excluding ads</p>{[7,30].map(n=><button key={n} onClick={()=>period(n)}>{n} days</button>)}<div className="flex items-end gap-1 h-36 my-4" role="img" aria-label="Daily views, detailed in the following table">{rows.map(r=><div key={r[0]} style={{height:r[1],background:'var(--pop)',flex:1}}/>)}</div><table><thead><tr>{['Day','Views','New fans','Members','Treats'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((x,j)=><td key={j}>{x}</td>)}</tr>)}</tbody></table></>}
function auth(){
if(!connected&&!offlineCopy)return <section className="card authBox"><h1>Membership is offline</h1><p>Online accounts are unavailable in this preview. You can still explore the club.</p><Link className="btn primary" href="/explore">Explore Members</Link></section>
const reset=page==='reset',recover=page==='recover',signup=page==='signup',label=reset?'Reset password':recover?'Recover account':signup?'Apply For Membership':'Sign in'
const open=intake==='open'
const notice=<><small className="clubLabel">OnlyCats membership</small><h1>{open?'Apply For Membership':'Applications paused'}</h1>{open&&<p>Apply anytime. We review and approve membership applications on a rolling basis.</p>}</>
if(signup&&applied)return <div className="card authBox"><h1>Application received</h1><p>We review and approve membership applications on a rolling basis.</p><p>{connected?'Once approved, return here and select “Complete registration” with the same email.':'Your membership is under review. Sign in here once approved.'}</p><Link href="/">Back to the feed</Link></div>
if(signup&&connected)return <section className="card authBox">{intake==='loading'?<p>Checking availability…</p>:intake==='error'?<p>Unable to check membership availability. Please refresh to try again.</p>:notice}{open&&<form onSubmit={async e=>{e.preventDefault();try{await request('/rest/v1/rpc/apply_for_membership',{address:new FormData(e.currentTarget).get('email')});submitted(true)}catch{say('Application unavailable. Please try again later.')}}}><label>Email<input type="email" name="email" required maxLength={254}/></label><button className="primary">Request membership</button></form>}<details><summary>Already approved? Complete registration</summary><form onSubmit={async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);try{await request('/auth/v1/signup',{email:fd.get('email'),password:fd.get('password')});say('Check your email to confirm membership.')}catch{say('Check your approval and email address.')}}}><input required type="email" name="email" aria-label="Approved email" placeholder="Approved email"/><input required minLength={8} type="password" name="password" aria-label="New password" placeholder="New password"/><button>Complete Registration</button></form></details><Link href="/signin">Sign in</Link></section>
if(signup&&!open)return <div className="card authBox">{notice}<Link href="/signin">Sign in</Link></div>
return <div className="card authBox">{signup?notice:<h1>{label}</h1>}{!connected?(recover||reset?<p>Local accounts stay on this browser and cannot be recovered by email.</p>:<><form onSubmit={async e=>{e.preventDefault()
const form=e.currentTarget,handle=(form.elements.namedItem('handle') as HTMLInputElement).value.trim(),password=(form.elements.namedItem('password') as HTMLInputElement).value
if(cats.some(c=>c.name.toLowerCase()===handle.toLowerCase()))return say('That creator name is reserved.')
try{await localAccount(handle,password,signup);if(signup){submitted(true);return}await init();router.push('/')}catch(err){say(err instanceof Error?err.message:'Account unavailable')}}}>
<label>Username<input required name="handle" autoComplete="username" pattern="[a-zA-Z0-9_]{3,24}" placeholder="Your username"/></label>
<label>Password<input required name="password" type="password" minLength={8} autoComplete={signup?'new-password':'current-password'} placeholder="At least 8 characters"/></label>
<small>This account stays in this browser. Clearing its data removes the account. Use a unique password.</small>
<button className="primary">{signup?"Request membership":label}</button></form></>):<form onSubmit={async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),email=fd.get('email'),password=fd.get('password')
try{let result=await request('/auth/v1/'+(recover?'recover?redirect_to='+encodeURIComponent(location.origin+'/reset'):reset?'user':signup?'signup':'token?grant_type=password'),recover?{email}:reset?{password}:{email,password},sessionStorage.token,reset?'PUT':'POST')
if(result?.access_token){sessionStorage.token=result.access_token;sessionStorage.uid=result.user.id;const dest=new URLSearchParams(location.search).get('next');location.assign(dest&&/^\/(?!\/)[a-z0-9/]*$/i.test(dest)?dest:'/feed')}else say(reset?'Password updated':'Check your email')}catch{say('Could not complete request. Retry.')}}}>{!reset&&<input type="email" name="email" required placeholder="Email"/>}{!recover&&<input name="password" type="password" required minLength={8} placeholder="Password"/>}<button>{label}</button></form>}<div className="actions"><Link href="/recover">Forgot password?</Link>{!signup&&<Link href="/signup">Apply For Membership</Link>}<Link href="/signin">Sign in</Link></div></div>}

function clubPanel(group:number){
const {date}=storySchedule(group,now)
async function cast(choice:number){
 if(!signedIn||busy.current)return
 busy.current=true
 try{
 const apply=async()=>{
 const current=await read()
 const next=castStoryVote(current.flags,group,date,choice,Date.now())
 if(next===current.flags){set(current);tick(Date.now());return}
 const updated={...current,flags:next}
 await write(updated);set(updated)
 }
 if(navigator.locks)await navigator.locks.request('onlycats',apply);else await apply()
 }catch{say('Vote not saved. Please retry.')}finally{busy.current=false}
}
return <Club key={group+'-'+date} group={group} now={now} cast={cast} flags={flags} update={keys=>save({...s,flags:{...flags,...keys}})} signedIn={signedIn}/>
}
function reviewApplications(){return <section className="card"><h2>Membership applications</h2><p>Local review on this browser only.</p><button onClick={()=>{const closing=intake==='open';localStorage.ocApplicationsPaused=closing?'yes':'no';setIntake(closing?'paused':'open')}}>{intake==='open'?'Pause applications':'Reopen applications'}</button>
{Object.keys(localStorage).filter(k=>k.startsWith('oc.account.')&&JSON.parse(localStorage[k]).status==='pending').map(k=><div className="actions" key={k}>@{k.slice(11)}{['Approve','Decline'].map(a=><button key={a} onClick={()=>{const row=JSON.parse(localStorage[k]);if(row.status!=='pending')return;localStorage[k]=JSON.stringify({...row,status:a==='Approve'?'approved':'declined'});tick(Date.now());say('Review saved')}}>{a}</button>)}</div>)}</section>}
function notificationList(compact:boolean){
 if(!signedIn)return <section className="welcomePanel guestMews"><img className="welcomePhoto" src="/join.webp" width="1774" height="887" alt="Three cats peeking over a sofa"/><div className="welcomeCopy"><small>Notifications</small><h2>Log in or Become A Member to catch the latest <em>mews</em></h2><div className="actions"><Link className="btn primary" href="/signin">Log in</Link><Link className="btn" href="/signup">Become a member</Link></div></div></section>
 const visible=alerts.filter(a=>!onlyUnread||!flags[a.key])
 return <section className="alerts"><h1>Notifications</h1><div className="alertTabs"><button aria-pressed={!onlyUnread} onClick={()=>filterAlerts(false)}>All</button><button aria-pressed={onlyUnread} onClick={()=>filterAlerts(true)}>Unread</button></div>
<div className="alertBar"><strong role="status">{unread?unread+' unread':'All caught up'}</strong>
<button disabled={!unread} onClick={()=>save({...s,flags:{...flags,...Object.fromEntries(alerts.map(a=>[a.key,true]))}})}>Mark all read</button></div>
{!visible.length&&<p>{onlyUnread?'No unread notifications.':'No notifications yet.'}</p>}
{visible.map(a=><article className={'alertItem '+(flags[a.key]?'read':'unread')} key={a.key}>
<Link href={a.href} onClick={()=>{setPanel(false);if(!flags[a.key])flip(a.key)}}><Portrait i={a.i} small/><span><strong>{a.title}</strong><small>{a.detail}</small></span></Link>
<button onClick={()=>flip(a.key)}>{flags[a.key]?'Mark unread':'Mark read'}</button></article>)}
 {compact&&<Link className="sqMore" onClick={()=>setPanel(false)} href="/notifications">See all notifications</Link>}{signedIn&&<Link onClick={()=>setPanel(false)} className="sqMore"  href="/settings">Notification preferences</Link>}</section>}
function content(){
if(!connected&&!offlineCopy&&page==='admin')return <h1>Moderator Access Required</h1>
if(!connected&&!signedIn&&page==="admin")return <><h1>Moderation</h1>{reviewApplications()}</>
if(!signedIn&&['settings','messages','saved','subscriptions','dashboard','admin'].includes(page))return <Join watching={false}/>

switch(page){
case 'privacy':case 'terms':case 'guidelines':return <Policy kind={page}/>
case 'calendar':return <ClubCalendar now={now}/>
case '':return <Discovery signedIn={signedIn} today={now} updates={updates} tales={<Premiere/>} renderPost={post} key={homeVersion} state={s} followCat={i=>flip('f'+i)}/>
case 'playroom':case 'explore':{
if(arg==='squads')return squadPage()
if(arg==='clubs'||page==='playroom'){
 const d=Number(path.split('/')[4])
 if(path.startsWith('/explore/clubs/results/')){
 if(!Number.isSafeInteger(d)||d<pollLaunch||d>=round)return <p>Results aren’t available. <Link href="/explore/clubs">Fan Groups</Link></p>
 const group=pollGroup(d),g=groups[group],story=g.episodes[d%2],result=groupResults(group,d,now)!,choice=storyChoice(flags,group,d)
 return <section className="card pastStory"><Link href="/explore/clubs">Fan Groups</Link><h1>{story[0]}</h1><small>{g.title} · {storyDate(d)} · Ended</small><p>{story[1]}</p>
 {[0,1].map(j=><div key={j}><p>{story[2+2*j]}{result.winner===j?' · Winner':''}{choice===j?' · Your vote':''} <strong>{result.percent[j]}%</strong></p><meter value={result.percent[j]} max={100} aria-label={story[2+2*j]}/></div>)}
 <h2>{story[2+2*result.winner]}</h2><p>{story[3+2*result.winner]}</p><small>Winners and percentages are randomized.</small></section>}
 const ordered=path.endsWith('/midnight')?[1,0,2]:[0,1,2].map(j=>pollGroup(j+Math.max(round,pollLaunch)))
 const visible=ordered.filter(j=>groupFilter==='All groups'||(groupFilter==='My groups'?flags['group'+j]:storySchedule(j,now).status===groupFilter))
 return <><h1>Fan groups</h1><p>Vote by midnight New York time. Winners and percentages are randomized for now.</p>
 <div className="categories groupFilters" role="group" aria-label="Filter fan groups">{['All groups',...(signedIn?['My groups']:[]),'Open','Upcoming','Ended','History'].map(x=><button key={x} aria-pressed={groupFilter===x} onClick={()=>setGroupFilter(x)}>{x}</button>)}</div>
 {groupFilter==='History'?<section className="card historyRows"><h2>Past 30 days</h2>{!historyDays.length&&<p>Results appear after the first poll closes.</p>}{historyDays.map(d=><Link key={d} href={resultPath(d)}><Portrait i={groups[pollGroup(d)].cast[0]} small/><span>{groups[pollGroup(d)].episodes[d%2][0]}<small>{groups[pollGroup(d)].title} · {storyDate(d)}</small></span>{myResults.includes(d)&&<small>You voted</small>}</Link>)}</section>:visible.length?visible.map(j=>clubPanel(j)):<p>Join a group to see its polls here. <button onClick={()=>setGroupFilter('All groups')}>Browse groups</button></p>}</>
}
if(arg==='play')return <><h1>Whisker Match</h1><Link href="/settings">My profile</Link><p>Flip two cards. Match all four pairs to earn the Perfect Pairs badge.</p><Pairs key={edition} date={edition} win={()=>save({...s,flags:{...flags,matchBadge:true}})} signedIn={signedIn}/><Badges flags={flags}/></>
const list=[5,22,2,17,1,21,18,8,4,15,23,11,0,20,13,10,24,25,6,12,9,19,14,16,7,3].filter(i=>(filter==='All'||cats[i].topic===filter)&&[...Object.values(cats[i]),pastimes[i],squadOf(i).title].join(' ').toLowerCase().includes(query.trim().replace(/^@/,'').toLowerCase()))
return <><div className="directoryTitle"><h1>Meet The Members</h1><div className="actions"><Link href="/calendar" className="btn">Club Calendar</Link><Link href="/explore/squads" className="btn">Squads</Link></div></div>{signedIn&&!query&&filter==='All'&&<MemberPicks flags={flags}/>}<div className="actions directoryTools"><input className="grow" aria-label="Search cats" placeholder="Search by cat, squad or personality" value={query} onChange={e=>search(e.target.value)}/><select value={filter} aria-label="Topic" onChange={e=>topic(e.target.value)}>{['All',...new Set(cats.map(c=>c.topic))].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>router.push(url(Math.floor(Math.random()*cats.length)))}>Surprise me</button></div>{list.length?tiles(list):<p>No cats found. <button onClick={()=>{topic('All');search('')}}>Clear search</button></p>}</>}
case 'cat':if(cat>=0)return profile(cat);break
case 'live':case 'clips':return <><h1>Clips</h1><ClipGrid key={path} start={cat} flags={flags} toggle={flip}/></>
case 'feed':case 'saved':return feed()
case 'stories':return <><h1>Cat Tales</h1>{(arg&&!taleAuthors.includes(cat))||(path.split('/')[3]&&Number(path.split('/')[3])!==round)?<p>This tale has expired. <Link href="/stories">Watch today’s tales</Link></p>:<CatTales key={path+':'+round+':'+signedIn} edition={round} start={cat} signedIn={signedIn} flags={flags} toggle={flip}/>}</>
case 'signin':case 'recover':case 'signup':case 'reset':return auth()
case 'dashboard':return dashboard()
case 'subscriptions':return <><h1>Catnip Credits</h1><p>{s.balance} Catnip Credits · No automatic renewal.</p>{rewardPanel()}<button className="mb-4" onClick={init}>Refresh balance</button>{ids.map(i=><div key={i} className="card row">{author(i)}<button className="push" onClick={()=>offer(i)}>{plans[(s.tiers[name(i)]||0)/10]||'Public'} · Manage</button></div>)}<h2>Ledger</h2>{s.ledger.length?s.ledger.map((x,j)=><p key={j}>{x}</p>):'No activity yet.'}</>
case 'messages':return <><h1>MeowMail</h1>{connected?'Messaging unavailable until access tests pass.':<div className="card"><p>{flags.accept?'Conversation':'1 unread request'}</p>{author(6)}<p>Can I send you my tuna case files?</p>{!flags.accept?<button disabled={flags.block} onClick={()=>flip('accept')}>Accept request</button>:<>{s.mail.map((x,j)=><p key={j}>{x}</p>)}<form onSubmit={e=>{e.preventDefault();const inp=e.currentTarget.elements.namedItem('msg') as HTMLInputElement;if(!flags.block&&inp.value.trim()){save({...s,mail:[...s.mail,'You: '+inp.value,'AgentWhiskers: Noted. The squirrel remains a suspect.']});inp.value=''}}}><input name="msg" maxLength={500} required placeholder="Message" disabled={flags.block}/><button disabled={flags.block}>Send</button></form></>}<div className="actions"><button onClick={()=>flip('mute')}>{flags.mute?'Unmute':'Mute'}</button><button onClick={()=>flip('block')}>{flags.block?'Unblock':'Block'}</button><button onClick={()=>report('AgentWhiskers message')}>Report</button></div></div>}</>
case 'notifications':return notificationList(false)
case 'settings':return <><h1>Profile & settings</h1>{canReview&&<Link href="/admin">Review Applications</Link>}<Badges flags={flags}/><Link href="/explore/play">Play Whisker Match</Link>{signedIn?<p>{connected?'Signed in':'@'+sessionStorage.ocUser}</p>:<div className="actions"><Link className="btn primary" href="/signup">Apply For Membership</Link><Link href="/signin">Sign in</Link></div>}<div className="actions settingsNav">{navigation}</div><h2>Notification preferences</h2>{events.map(x=><label className="block my-3" key={x}><input type="checkbox" checked={!flags['off'+x]} onChange={()=>flip('off'+x)}/> {x}</label>)}{signedIn?<button onClick={async()=>{try{if(connected)await request('/auth/v1/logout',{})}finally{sessionStorage.clear();sessionStorage.ocIntroDone='yes';reloadWithoutIntro()}}}>Sign out</button>:!connected&&<button onClick={()=>{if(confirm('Erase guest activity and guest photos?')){s.photos.forEach(p=>media(p.id,''));localStorage.removeItem('onlycats');reloadWithoutIntro()}}}>Reset guest data</button>}</>
case 'admin':return connected?(canReview?<CommunityDesk review/>:<h1>Moderator Access Required</h1>):<><h1>Moderation</h1>{reviewApplications()}<p>Review queue</p><h2>Reports</h2>{!s.reports.length&&'Queue empty'}{s.reports.map((r,j)=><div className="card" key={j}>{r}<div className="actions">{['Dismiss','Remove','Suspend'].map(x=><button key={x} onClick={()=>{const reason=prompt('Moderator reason');if(reason)save({...s,reports:s.reports.filter((_,k)=>k!==j),audit:[new Date().toISOString()+' Moderator · '+x+' · '+r+' · '+reason,...s.audit],flags:{...flags,['removed'+r.split(' · ')[0]]:x!=='Dismiss'}})}}>{x}</button>)}</div></div>)}<h2>Audit log</h2>{s.audit.map(x=><p key={x}>{x}</p>)}</>
case 'ads':{const i=ads.findIndex((_,j)=>slug(j)===path.replace(/%20/gi,' '));if(i>=0)return <div className="card"><small>Sponsored</small><SponsorPhoto i={i}/><h1>{ads[i][0]}</h1><p>{ads[i][1]}</p><div className="quote">“{['The flaps fold perfectly.','One tin was insufficient.','I tangled it immediately.','Smells like Friday.','The packaging stole the show.','My sofa is history.','Almost had it.','I slept through the finale.','My paws have vanished.','Even the dog lost my trail.'][i]}” — {name(i)}</div><Link href="/">Return home</Link></div>}
}
return <section className="lostCat"><Portrait i={1}/><small>404</small><h1>The cat knocked this page off the table.</h1><Link className="btn primary" href="/explore">Explore Cats</Link></section>}
return <><header><div className="wrap"><Link className="brand" href="/" aria-label="Return to the OnlyCats feed" onClick={e=>{
if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
search('');topic('All');refreshHome(n=>n+1);window.scrollTo(0,0)
if(path==='/'){e.preventDefault();void init();router.refresh?.()}
}}><svg viewBox="0 0 50 50" aria-hidden="true"><path fill="var(--pop)" d="M4 7Q4 2 9 5L19 12Q25 10 31 12L41 5Q46 2 46 7V28C46 52 4 52 4 28Z"/><g stroke="#122949" strokeWidth="3" strokeLinecap="round" fill="none"><path className="eyes" d="M13 23q2 3 5 0M32 23q2 3 5 0"/><path d="M21 34V31a4 4 0 0 1 8 0v3"/></g><rect x="18" y="33" width="14" height="10" rx="3" fill="white"/></svg><span>Only<b>Cats</b></span><small className="brandTagline">{tagline}</small></Link><nav className="topDesktop" aria-label="Main">{navItems}<Link href="/clips" aria-current={(page==="clips"||page==="live")?"page":undefined} className={(page==="clips"||page==="live")?"on":""}>Clips</Link></nav>{signedIn&&<><button className="push memberBell" aria-haspopup="dialog" aria-expanded={panel} aria-label={'Notifications, '+unread+' unread'} onClick={()=>{filterAlerts(false);setPanel(true)}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d={icons[7]}/></svg>{unread>0&&<b className="alertCount">{unread}</b>}</button>{panel&&<Modal close={()=>setPanel(false)}>{notificationList(true)}</Modal>}</>}{signedIn&&<Link className="wallet" href="/subscriptions">✦ {s.balance}<span className="desktop"> credits</span></Link>}{signedIn?<Link className="btn accountBtn" href="/dashboard">＋ New post</Link>:<><Link className="signInLink push" href="/signin">Sign in</Link><Link className="btn primary accountBtn" href="/signup">Apply For Membership</Link></>}</div><nav className="mobile" aria-label="Main">{navItems}<Link href="/clips" aria-current={(page==="clips"||page==="live")?"page":undefined} className={(page==="clips"||page==="live")?"on":""}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="4" width="20" height="16" rx="4"/><path d="M10 8v8l6-4z"/></svg>Clips</Link></nav></header>
<main id="main-content" tabIndex={-1} data-page={page==="live"?"clips":page||"stream"}>{['messages','notifications','subscriptions','dashboard','settings'].includes(page)?<div className="layout">{rail()}<section>{content()}</section>{suggestions()}</div>:content()}{['explore','feed','clips','cat'].includes(page)&&!arg?.startsWith('play')&&<SponsorBar key={page} index={['','explore','feed','clips','cat'].indexOf(page)+1}/>}</main><footer className="clubTagline"><strong>OnlyCats</strong> {tagline}<div className="policyLinks"><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link><Link href="/guidelines">Community Guidelines</Link></div></footer>
 {gate&&!signedIn&&<Modal close={()=>setGate(false)}><h2>Join the conversation</h2><p>Log in or become a member to read more comments and leave a reply.</p><div className="actions"><Link className="btn primary" href="/signin">Log In</Link><Link className="btn" href="/signup">Become A Member</Link></div></Modal>}
{album&&<Modal large close={()=>openAlbum(null)}><figure className="lightbox"><img src={photo(album.i,album.j).src} alt={photo(album.i,album.j).alt}/><figcaption aria-live="polite">{photo(album.i,album.j).caption}</figcaption>{album.j<3&&<div className="actions"><button onClick={()=>browse(-1)}>Previous</button><button onClick={()=>browse(1)}>Next</button></div>}</figure></Modal>}
{idx>=0&&<Modal large close={close}><div onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{let dx=e.changedTouches[0].clientX-touch.current;if(Math.abs(dx)>60)move(dx<0?1:-1)}}><><button className="flat mx-auto" onClick={()=>move(1)}><img src={art(idx)} alt={name(idx)}/></button><p>{name(idx)} · {cats[idx].quote}</p><button onClick={()=>move(-1)}>Previous</button><button onClick={()=>move(1)}>Next</button></></div></Modal>}
{signedIn&&plan>=0&&!charge&&<Modal close={()=>offer(-1)}><h2>{name(plan)}</h2><p>Join with earned Catnip Credits. All badges open club stories. Choose a bigger badge to cheer on your cat.</p>{[10,20,30].map(n=><button className="block my-3" key={n} disabled={(s.tiers[name(plan)]||0)>=n} onClick={()=>ask({key:name(plan),n,title:plans[n/10]})}>{plans[n/10]} · {n} credits</button>)}{!!s.tiers[name(plan)]&&<button onClick={()=>{if(confirm('End access immediately without refund? Individual unlocks stay yours.')){if(connected)spend(name(plan),0).then(set).catch(()=>say('Cancellation failed'));else save({...s,tiers:{...s.tiers,[name(plan)]:0}});offer(-1)}}}>Leave club</button>}</Modal>}
{(charge||plan>=0)&&!signedIn&&<Modal close={()=>{ask(null);offer(-1)}}><Join watching={false}/></Modal>}
{charge&&signedIn&&<Modal close={()=>ask(null)}><h2>{charge.title}</h2><p>Cost {charge.n-(s.tiers[charge.key]||0)} · {s.balance>=charge.n-(s.tiers[charge.key]||0)?'Balance after '+(s.balance-charge.n+(s.tiers[charge.key]||0)):'Available '+s.balance} credits</p>{purchase(s,charge.key,charge.n)===s?<><p>Earn more credits or check your existing access.</p><Link className="btn primary" href="/subscriptions" onClick={()=>{ask(null);offer(-1)}}>Earn credits</Link></>:<button className="primary" onClick={async()=>{if(busy.current)return;busy.current=true;try{if(connected){if(!sessionStorage.token){router.push('/signin?next='+encodeURIComponent(path));return}set(await spend(charge.key,charge.n));offer(-1);ask(null);return}await navigator.locks.request('onlycats',async()=>{let current=await read();if(current.balance!==s.balance||current.tiers[charge.key]!==s.tiers[charge.key]){set(current);say('Balance changed. Please retry.');return}await save(purchase(current,charge.key,charge.n),'Confirmed')});offer(-1);ask(null)}catch{say('Could not apply credits')}finally{busy.current=false}}}>Confirm</button>}</Modal>}
{toast&&<div className="toast" role="status">{toast}</div>}</>}
function sessionStorageSafe(){return typeof window!=='undefined'&&!!sessionStorage.token}
