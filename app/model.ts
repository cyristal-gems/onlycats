export type Photo={id:string,caption:string,alt:string,tier:string,date:number,draft:boolean,pin:boolean}
export type State={balance:number,flags:Record<string,boolean>,tiers:Record<string,number>,comments:Record<string,string[]>,votes:Record<string,string>,ledger:string[],reports:string[],audit:string[],mail:string[],photos:Photo[],name:string,epoch:number}
export const day=86400000
export function fresh():State{return {balance:10,flags:{},tiers:{},comments:{},votes:{},ledger:[],reports:[],audit:[],mail:[],photos:[],name:'',epoch:Date.now()}}
export function active(time:number,now:number){return now>=time&&now<time+day}
export function vote(s:State,k:string,v:string,end:number,now=Date.now()){if(now>=end||s.votes[k])return s;return {...s,votes:{...s.votes,[k]:v}}}
export function purchase(s:State,key:string,n:number){
const cost=n-(s.tiers[key]||0)
if(cost<=0||cost>s.balance||!Number.isSafeInteger(cost))return s
return {...s,balance:s.balance-cost,tiers:{...s.tiers,[key]:n},ledger:[key+' −'+cost,...s.ledger]}}

export type Reward='visit'|'poll'|'challenge'|'loaf'
export const awards={visit:10,poll:2,challenge:3,loaf:2}
export const titles={visit:'Daily purr',poll:'Purr Poll',challenge:'Guess the cat',loaf:'Loaf of the Week'}
export function calendar(time:number){
 const date=Math.floor(time/day),week=Math.floor((date+3)/7)
 const target=(date*7+3)%12,choices=[target,(target+5)%12,(target+8)%12]
 const questions=[
 ['Which spot wins nap time?','Warm laundry','Sunny windowsill','Fresh cardboard box'],
 ['What deserves a midnight investigation?','The fridge hum','A shadow','The missing tuna'],
 ['Pick a toy for the zoomies','Felt mouse','Crinkle tunnel','Feather wand'],
 ['Which sound brings you running?','Treat tin','Can opener','My human’s keys'],
 ['Where should we hide the toy mouse?','Inside a slipper','Under the sofa','In a tote bag'],
 ['Choose a morning ritual','Window patrol','Biscuit making','Breakfast encore'],
 ['Who gets the best seat?','The kitten','The senior cat','Whoever fits the box'],
 ['Pick a rainy day activity','Bird watching','Blanket tunneling','A long stretch']
 ]
 const [question,...answers]=questions[date%questions.length]
 const nominees=[0,4,7,3,2,1,9,11,8,10,6,5]
 return {date,week,target,choices:choices.slice(date%3).concat(choices.slice(0,date%3)),question,answers,
 nominees:[0,1,2].map(n=>nominees[(week+n)%12])}
}
export function rewardKey(kind:Reward,time:number){
 const c=calendar(time)
 return kind+'-'+(kind==='loaf'?c.week:c.date)
}
export function earn(s:State,kind:Reward,answer:number,time:number):State{
 const key=rewardKey(kind,time),c=calendar(time)
 if(s.votes[key]!==undefined||!Number.isInteger(answer))return s
 if(kind==='visit'?c.date<=Math.floor(s.epoch/day):kind==='challenge'?answer!==c.target:answer<0||answer>2)return s
 const amount=awards[kind]
 return {...s,votes:{...s.votes,[key]:String(answer)},balance:s.balance+amount,
 ledger:[titles[kind]+' +'+amount+' · '+new Date(time).toISOString().slice(0,10),...s.ledger]}
}

// New York calendar days, independent of the viewer's device time zone.
const eastern=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'})
export function groupPeriod(time:number){
 const parts=Object.fromEntries(eastern.formatToParts(time).map(p=>[p.type,Number(p.value)]))
 const date=Date.UTC(parts.year,parts.month-1,parts.day)/day
 // New York midnight falls at either 04:00 or 05:00 UTC.
 const five=(date+1)*day+5*3600000
 const hour=Number(eastern.formatToParts(five).find(p=>p.type==='hour')!.value)
 return {date,end:five-hour*3600000}
}
export const pollLaunch=Date.UTC(2026,11,23)/day
export const pollGroup=(date:number)=>((date-pollLaunch)%3+3)%3
export function groupResults(group:number,date:number,now:number){
 if(group===2&&date===pollLaunch-2&&groupPeriod(now).date>=pollLaunch-1)return {winner:0,percent:[63,37]}
 if(date<pollLaunch||date>=groupPeriod(now).date)return null
 let h=Math.imul(date+1,0x45d9f3b)^Math.imul(group+7,0x27d4eb2d)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=(h^(h>>>16))>>>0
 const winner=h%2,share=51+((h>>>1)%31)
 return {winner,percent:winner?[100-share,share]:[share,100-share]}
}
export function storyChoice(flags:State['flags'],group:number,date:number){
 const key='ending:'+group+':'+date+':'
 return flags[key+0]?0:flags[key+1]?1:null
}
export function castStoryVote(flags:State['flags'],group:number,date:number,choice:number,now:number){
 if(date<pollLaunch||group!==pollGroup(date)||groupPeriod(now).date!==date||storyChoice(flags,group,date)!==null||![0,1].includes(choice))return flags
 return {...flags,['ending:'+group+':'+date+':'+choice]:true,['storyBadge'+group]:true}
}

export function storySchedule(group:number,now:number){
 const today=groupPeriod(now).date
 const offset=(group-pollGroup(today)+3)%3
 const date=today<=pollLaunch?(group===2&&today>=pollLaunch-1?pollLaunch-2:pollLaunch+group):today+(offset===2?-1:offset)
 const start=groupPeriod((date-1)*day+day/2).end
 const end=groupPeriod(date*day+day/2).end
 return {date,start,end,status:date<today?'Ended':date>today?'Upcoming':'Open'}
}

export const dispatches=[
 'The library chair has passed inspection. Its occupant is under review.',
 'Today’s renovation is an open floor plan. I ate the floor.',
 'I hid in a dark sweater. The sweater went to work.',
 'My sunny window got a new curtain. I have filed an appeal.',
 'I gave breakfast five stars and requested a second opinion.',
 'I’ve renamed the meeting to This Could Have Been A Nap.',
 'Fresh paw prints under the bird feeder. They match mine. Odd.',
 'Start with the softest corner. Knead until a friend sits down.',
 'The forecast calls for one leaky tap and scattered splashes.',
 'My newest bowl has room for both whiskers and seconds.',
 'Barbara the finch has started bringing her own lunch.',
 'A sweater with pockets! Now who has the treats?',
 'Three saves in a row. The yarn is asking for a rematch.',
 'The first firefly blinked. I blinked back. We’re friends.',
 'Today’s kitchen lesson is patience. I’m repeating the class.',
 'I followed a butterfly to a leaf and lost track of both.',
 'The record skipped. The humans think I did a remix.',
 'New sunbeam spotted behind the curtain. Saving you a seat.',
 'One rose for the vase. One ribbon for me.',
 'I won the stair sprint. The laundry basket came in second.',
 'Packed two socks and a toy mouse. Where are we going?',
 'My left paw plays jazz. My right paw is still deciding.',
 'Croissant scores are in. Full marks for the crescent shape.',
 'That crater looks like a food bowl. Zoom in, please.',
 'The detective found a hair on page nine. It was mine.',
 'Every square of this quilt has been nap tested.'
]
export const journals=[
  [
    "I have granted the footstool independence. It may govern itself until I need to get down.",
    "At Sunday judging, a kitten tucked a toy mouse under both paws. I awarded extra points for hospitality.",
    "Someone shelved the dictionaries sideways. At last, a staircase suitable for a gentleman.",
    "My portrait came back from the framer. The artist has taken liberties with my waistcoat. I do not own one."
  ],
  [
    "I ordered a window seat. The plane came to my sofa.",
    "The delivery guy waved at me through my new window. I think that makes him my neighbor.",
    "I drew up plans for a second floor. Does anyone know which way the paper goes?",
    "A little strip of sunlight comes through the handle at four. That’s where I keep my nose."
  ],
  [
    "Tonight’s hiding spot lasted eleven seconds. I forgot about the mirror.",
    "I left two paw prints in the flour. The rest of the trail is classified.",
    "My shadow disappeared at sunset. Taking applications for a new understudy.",
    "We tried a glow-in-the-dark ball. For a brief, glorious moment it looked like I could make the moon float."
  ],
  [
    "I have discovered that a silk pillowcase is a very short slide.",
    "The groomer made a tiny cloud from my brush. I’ve named her Duchess.",
    "My human opened a parasol on the balcony. Table service would complete the experience.",
    "A pea rolled under my cushion. Finally, a fairy tale with a credible plot."
  ],
  [
    "Tonight’s waiter remembered my usual table. I have been sitting beside it since noon.",
    "The tasting menu came in a puzzle feeder. I would like to speak to the puzzle.",
    "I heard a can open on television and arrived in the living room with my own napkin.",
    "A single salmon flake landed on my nose. Presentation impeccable. Difficult to reach."
  ],
  [
    "I sent a calendar invite for 4:07 a.m. Mom declined, so I made it recurring.",
    "The new mouse has a tiny red light underneath. Our relationship just got complicated.",
    "I changed the desktop wallpaper to a close-up of my ear. Everyone agrees the detail is incredible.",
    "Today I discovered the space bar. There is just enough space for my chin."
  ],
  [
    "Case 41. A muddy footprint beside the planter led directly to a very embarrassed gardener.",
    "I wore a leaf for camouflage. The caterpillar already living there asked me to move.",
    "Intercepted a coded message at dawn. Three chirps, a pause, then somebody dropped a blueberry.",
    "I checked the birdbath for fingerprints. The evidence was a little watered down."
  ],
  [
    "When I was small, the kitchen clock ticked me to sleep. I found a little one for the kitten’s bed today.",
    "A child read me a whole book upside down. Best dragon voice I’ve heard in years.",
    "I’ve worn a hollow in the old sofa. Three generations of kittens have learned to curl up in it.",
    "My back paws take the stairs slowly these days. A good friend waits on every landing."
  ],
  [
    "The kitchen tap delivered a distress signal. One drip every eight seconds. I sent a saucer.",
    "Found a rubber duck stranded behind the hamper. Crew morale improved considerably after the rescue.",
    "The washing machine has a porthole. I have watched the same striped sock sail past nine times.",
    "A leaf crossed the puddle under our window in record time. Fine wind from the west."
  ],
  [
    "My human spun the potter’s wheel and a lump of mud grew a neck. I watched for another hour in case it grew ears.",
    "They named a glaze after my left cheek. The right cheek would like its own collection.",
    "A tiny paw impression survived the kiln. I’m signing all future work this way.",
    "Today’s vase holds exactly one feather. Anything more would spoil the balance."
  ],
  [
    "A blue jay buried a peanut under my lookout chair. Marked the spot with a pinecone for him.",
    "My first patrol after the rain turned up seven snails in a very slow parade.",
    "I know the woodpecker’s morning knock now. Two quick taps and a drumroll.",
    "The porch swing creaks in the wind. If I sit right in the middle, I can hear the wrens again."
  ],
  [
    "My new sweater has a hood. My ears have filed separate objections.",
    "The square of floor above the downstairs bakery is warm by six. I got there at five to beat the rush.",
    "I tried a cable knit today. Very handsome, but it leaves little braids on my belly.",
    "The printer just delivered three warm sheets. I’ll be handling the paperwork."
  ],
  [
    "Training update. I can stop a rolling pom-pom with either foot, provided I see it coming.",
    "We moved the goalposts closer together. Now I can defend the entire net lying down.",
    "Half-time lasted until someone found the ball in Dad’s slipper.",
    "I invited Dash to a friendly match. We spent the first half arguing over who got to chase the whistle."
  ],
  [
    "The moon followed our car all the way home. I kept checking at every turn.",
    "A moth traced a tiny heart on the other side of the glass. I put my nose in the middle.",
    "My balcony chair has a loose thread pointing north. It’s a surprisingly good compass.",
    "Tonight the windows across the street went dark one by one. The very last light was a fish tank."
  ],
  [
    "I got my own little chef’s hat. Every time I look down to read the recipe, the kitchen disappears.",
    "The timer dinged and I ran to the table. Apparently it takes longer than that to make a table.",
    "My human cracked an egg with one hand. I brought both paws to the demonstration and still missed it.",
    "We set a place for Grandpa today. I folded his napkin into something very close to a swan."
  ],
  [
    "A raindrop rolled from one end of a leaf to the other. I moved my head the whole way with it.",
    "The gardener put little labels in the soil. My favorite plant is the one called Do Not Move.",
    "I spent the afternoon watching a ladybug try every exit on the watering can.",
    "The greenhouse glass fogged up. I drew a tiny path through the mist with my nose."
  ],
  [
    "Side B starts with a doorbell. We have all fallen for it twice.",
    "I sorted the records by the color of the labels. Dad spent an hour looking for the blues.",
    "My human put on a live album. I bowed when the audience clapped.",
    "Jazz came over for a listening party. We both fell asleep during the drum solo and woke up on the same beat."
  ],
  [
    "The lace panel makes a garden of little flowers on my paws when the light comes through.",
    "I watched the first snowfall through the window today. Every flake landed without making a sound.",
    "Today I learned that a breeze can reveal an entire cat who thought she was hidden.",
    "The curtain hem is finally the right length. My tail can peek out without giving away the rest."
  ],
  [
    "I watched three bouquets leave the shop today. One came back because the card still needed a kiss.",
    "My best arrangement so far is a single paper daisy in a blue thread spool.",
    "The florist put a bell on the door. I have promoted myself to head of greetings.",
    "We tied thirty bows for a wedding. Mine came out sideways, so the bride wore it on her shoe."
  ],
  [
    "I challenged the elevator to a race and won by a landing. Nobody told me it was going down.",
    "My personal best from sofa to hallway now includes a very elegant corner slide.",
    "Coach put a crinkly tunnel on the course. I went in at top speed and stayed for the acoustics.",
    "The finish line was a ribbon. I kept running with it until somebody asked for it back."
  ],
  [
    "Hotel review. Excellent view of pigeons, a deep windowsill and a receptionist who knows my name.",
    "I collect luggage tags from every trip. The one from Maine still smells faintly of pine.",
    "We stopped at a red light beside a dog in a yellow raincoat. We nodded like old friends.",
    "My travel blanket came home with a tiny bit of beach in it. I’m keeping that part."
  ],
  [
    "I played one quiet note during a very dramatic pause. The whole room laughed, including the pianist.",
    "My first duet with the metronome went well until I caught it.",
    "I found the bass pedal under the piano. Suddenly every sound had a very long tail.",
    "The little girl next door learned my favorite song. Now I wait by the wall at practice time."
  ],
  [
    "A loaf came out of the oven with a crack shaped like a smile. I smiled back from the doorway.",
    "The baker drew a wheat stalk on the flour bag. I posed beside it for the new shop sign.",
    "Today the delivery baskets smelled like cinnamon. I followed them as far as the front desk.",
    "A customer asked which bun was the softest. The baker pointed at me."
  ],
  [
    "I taped a paper star to the window. It’s the only one I can find on cloudy nights.",
    "We pointed the telescope at Saturn. I’d been drawing the rings the wrong way around.",
    "My human says the light took years to reach us. I stayed up another minute so it wouldn’t miss me.",
    "The ceiling projector put a galaxy on my belly. Every breath made the stars drift farther apart."
  ],
  [
    "The librarian put my chair beside the returns cart. Now I get first pick of every adventure.",
    "I fell asleep on page forty and woke up in a different chapter. Somebody has been reading ahead.",
    "A very small reader asked me what a purr looks like in print. We settled on twelve little r’s.",
    "I found a pressed leaf inside a borrowed book. It’s autumn on page eighty-six forever."
  ],
  [
    "We made a pocket for a child’s favorite pebble. I checked the size with one careful toe.",
    "I watched a blue square become part of an ocean. Tomorrow we’re adding a tiny sailboat.",
    "My human sewed a little patch over the worn spot on my mat. I recognized the fabric from her old shirt.",
    "A ribbon curled itself into a perfect question mark. I left it on the sewing table for morning."
  ]
]

// Each poll has its own member photo, independent of the Clips library.
export const pollPhotos=[[[14,0],[14,1]],[[23,1],[15,0]],[[24,0],[25,1]]] as const

export function memberOfMonth(now:number,count:number){
 const parts=eastern.formatToParts(now)
 const part=(key:string)=>Number(parts.find(p=>p.type===key)?.value)
 const months=(part('year')-2026)*12+part('month')-12
 return ((5+months)%count+count)%count
}

type Entry={id:number,i:number,type:number}
export function trendPool(films:Entry[],journals:Entry[],feed:Entry[]){
 const excluded=new Set(feed.map(p=>p.id))
 return [...films,...journals.filter(p=>p.type===6||p.type===8)].filter(p=>!excluded.has(p.id))
}

// Daily demo activity. Shared by all visitors, with no viewer tracking.
export function trendPicks(items:{id:number,i:number,type:number,squad:string,comments:number}[],date:number){
 const chosen=new Set<number>()
 const signal=(id:number,seed:number)=>((Math.imul(date+seed,1103515245)^Math.imul(id+1,2654435761))>>>0)%1000
 const activity=new Map<string,number>()
 for(const p of items)activity.set(p.squad,(activity.get(p.squad)||0)+signal(p.id,7))
 const metrics=[
  {title:'Most Watched',points:(p:typeof items[number])=>p.type===5?signal(p.id,1):-1},
  {title:'Most Liked This Week',points:(p:typeof items[number])=>Math.min(128+(p.id*7919+p.i*113)%3857,signal(p.id,2))},
  {title:'Most Discussed Photo',points:(p:typeof items[number])=>p.type===5?-1:p.comments*1000+signal(p.id,3)},
  {title:'Rising Member',points:(p:typeof items[number])=>signal(p.i,4)},
  {title:'Trending Squad',points:(p:typeof items[number])=>activity.get(p.squad)||0}
 ]
 return metrics.flatMap(({title,points})=>{
  const winner=items.filter(p=>!chosen.has(p.i)&&(title==='Most Watched'||p.type!==5)&&points(p)>=0).sort((a,b)=>points(b)-points(a)||a.id-b.id)[0]
  if(!winner)return []
  chosen.add(winner.i)
  return [{title,post:winner}]
 })
}

export function clubCalendar(now:number,count:number){
 const today=groupPeriod(now).date
 const date=new Date(today*day)
 const month=date.getUTCMonth(),year=date.getUTCFullYear()
 const history=Array.from({length:Math.max(0,(year-2026)*12+month-11+1)},(_,j)=>{
  const when=Date.UTC(year,month-j,15)
  return {when,i:memberOfMonth(when,count)}
 })
 return {today,history}
}
export function birthdayList(now:number,dates:string[]){
 const today=groupPeriod(now).date
 const year=new Date(today*day).getUTCFullYear()
 return dates.map((md,i)=>{
  const [m,d]=md.split('-').map(Number)
  const stamp=(y:number)=>Date.UTC(y,m-1,d)/day
  const next=stamp(year)<today?stamp(year+1):stamp(year)
  return {i,next,left:next-today}
 }).sort((a,b)=>a.left-b.left)
}
export function recommendations(topics:string[],teams:string[],flags:Record<string,boolean>,posts:{i:number,id:number}[]){
 const taste=topics.map((_,i)=>Number(!!flags['f'+i])*3)
 for(const p of posts)if(flags['l'+p.id]||flags['s'+p.id])taste[p.i]++
 return topics.map((topic,i)=>{
  const team=teams[i]
  const followed=!!flags['squad:'+team]
  const score=taste.reduce((sum,n,j)=>sum+n*(Number(topics[j]===topic)+2*Number(teams[j]===team)),followed?6:0)
  return {i,score,followed}
 }).filter(x=>x.score&&!flags['f'+x.i]).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,3)
}
