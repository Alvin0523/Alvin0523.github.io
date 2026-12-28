import {createRelay} from './relay.js'
import {choreography} from './choreography.js'
import {setupOverview} from './overview.js'
import {createFlow} from './flow.js'
import {smooth} from './trajectory.js'
import {setupCover} from './cover.js'
import {currents} from './currents.js'
import {layout} from './sceneLayout.js'

export function startStory(){
 const $=q=>document.querySelector(q)
 const story=$('#story'),canvas=$('#robot'),poster=$('#poster')
 const stops=JSON.parse(story.dataset.tour)
 const last=stops.length-1
 const entries=Object.fromEntries(Array.from(document.querySelectorAll('#robot-links a'),a=>[a.dataset.model,a]))
 const plates=[...story.querySelectorAll('.plate')]
 const chips=[...story.querySelectorAll('.track button')]
 const notes=$('#notes'),source=$('#source')
 const plots=[...story.querySelectorAll('[data-plot]')]
 const legends={car:'Task 1 · simulated route',omninxt:'Figure eight · VIO vs. reference',waffle:'Frontier map · simulation',scout:'Proposed Nav2 route',piper:'Joint angles · episode 33'}
 const snippets=notes.querySelectorAll('section')
 const next=$('.step.next'),back=$('.step.back'),track=$('.track')
 const motion=$('#motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const hint=$('#hover-note')
 const lettering=choreography(plates)
 const flow=createFlow(story,stops)
 const relay=createRelay(story,stops)
 const field=currents($('#currents'))
 let paused=reduce.matches,index=-1,visible=true,view,position=0,preload
 let step=0
 const overview=setupOverview(story,reduce,i=>travel.go(i,true))
 const color=(stop,dark)=>dark?stop.light:stop.color
 function focus(key){
   for(const [id,a] of Object.entries(entries))a.classList.toggle('active',key===id)
   hint.hidden=!key
   if(key)hint.textContent=entries[key].title
   view?.focus(key)
 }
 for(const [key,a] of Object.entries(entries)){
   a.onpointerenter=a.onfocus=()=>focus(key)
   a.onpointerleave=a.onblur=()=>focus('')
 }
 function warm(){
   clearTimeout(preload)
   if(!view||!visible)return
   preload=setTimeout(()=>{
     if(!navigator.connection?.saveData)view.warm(index+1)
   },450)
 }
 function select(i){
   index=i
   const stop=stops[i]
   plates.forEach((p,j)=>{
     p.hidden=snippets[j].hidden=j!==i
   })
   story.dataset.chapter=stop.keys[0]||'intro'
   for(const plot of plots)plot.classList.toggle('on',plot.dataset.plot===stop.keys[0])
   $('#legend').textContent=legends[stop.keys[0]]||''
   for(const [key,a] of Object.entries(entries))a.hidden=i===0||!stop.keys.includes(key)
   $('#all-robots').hidden=!i
   next.title=i===last?'More research':'Next chapter'
   next.setAttribute('aria-label',next.title)
   if(stop.poster){poster.src=stop.poster;poster.hidden=false}
   poster.alt=stop.name
   if(!i)poster.hidden=true
   document.body.style.setProperty('--light',stop.light)
   focus('')
   warm()
 }
 function render(cursor,raw){
   const value=cursor
   position=value
   step=Math.round(cursor)
   overview.seek(cursor)
   chips.forEach((chip,j)=>{
     if(j===step)chip.setAttribute('aria-current','step')
     else chip.removeAttribute('aria-current')
   })
   back.disabled=step===0
   $('#now').textContent=step===0?'Overview':stops[Math.round(value)].name
   const i=Math.round(value),delta=value-i,d=Math.abs(delta)
   if(i!==index)select(i)
   const dark=document.documentElement.classList.contains('dark')
   const a=color(stops[Math.floor(value)],dark),b=color(stops[Math.ceil(value)],dark)
   const accent='#'+[1,3,5].map(k=>{
     const x=parseInt(a.slice(k,k+2),16),y=parseInt(b.slice(k,k+2),16)
     return Math.round(x+(y-x)*(value%1)).toString(16).padStart(2,'0')
   }).join('')
   document.body.style.setProperty('--accent',accent)
   const plot=plots.find(el=>el.classList.contains('on'))
   const reveal=smooth(.32,.02,d)
   if(plot)plot.style.setProperty('--reveal',reveal)
   const intro=smooth(.36,.035,value)
   const solid=value>1?smooth(.28,.18,d):smooth(.34,.095,d)
   story.style.setProperty('--intro',intro)
   $('.narrative').hidden=!i
   story.style.setProperty('--exhibit',i===0?0:solid)
   $('#stage').inert=i===0||solid<.04
   $('.narrative').inert=d>.4||(!i&&cursor>.25)
   flow.seek(value,dark)
   relay.seek(value)
   if(i&&solid>0)field.paint(value,accent,dark,plot?1-reveal*.89:1)
   field.play(i>0&&solid>0&&!paused&&visible&&!document.hidden)
   const plate=plates[i]
   lettering(i,delta)
   if(i)plate.style.opacity=smooth(.315,.15,d)
   if(i)for(const [j,el] of [...plate.children].entries()){
     if(el.tagName==='H2')continue
     const amount=smooth(.035+j*.03,.32+j*.035,d)
     const dy=-Math.sign(delta)*amount
     el.style.transform='perspective(850px) translateY('+(dy*38)+'px) rotateX('+(-dy*42)+'deg) scale('+(1-.14*amount)+')'
     el.style.opacity=1-amount
   }
   $('.desk').style.setProperty('--distance',d)
   const fraction=raw/last
   $('#percent').textContent=Math.round(fraction*100)+'%'
   $('#needle').style.left='calc('+((.5+raw)/chips.length*100)+'% - 1px)'
   view?.seek(value)
 }
 const travel=setupCover(story,chips.length,reduce,render)
 new MutationObserver(travel.refresh).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 function route(){
   if(location.hash==='#overview')return travel.go(0,true)
   const key=Object.keys(entries).find(k=>entries[k].dataset.id===location.hash.slice(1))
   if(!key)return
   const i=stops.findIndex(s=>s.keys.includes(key))
   if(i>=0){travel.go(i,true);focus(key)}
 }
 route()
 window.addEventListener('hashchange',route)
 back.onclick=()=>travel.go(step-1)
 next.onclick=()=>travel.go(step+1)
 for(const [i,button] of chips.entries())button.onclick=()=>travel.go(i)
 // Short clicks go to a display. A horizontal drag scrubs the same scroll timeline.
 let scrub
 track.onpointerdown=e=>{if(e.button===0)scrub={x:e.clientX,id:e.pointerId}}
 track.onpointermove=e=>{
   if(e.pointerId!==scrub?.id)return
   if(!scrub.moved&&Math.abs(e.clientX-scrub.x)<6)return
   story.setAttribute('data-scrubbing','')
   scrub.moved=true
   track.setPointerCapture(e.pointerId)
   const r=track.getBoundingClientRect()
   travel.go(Math.max(0,Math.min(last,(e.clientX-r.left)/r.width*chips.length-.5)),true)
 }
 track.onpointerup=track.onpointercancel=()=>{
   story.removeAttribute('data-scrubbing')
   if(scrub?.moved)travel.go(step)
   scrub=null
 }
 function showCode(open){
   source.setAttribute('aria-expanded',String(open))
   notes.hidden=!open
 }
 source.onclick=()=>showCode(notes.hidden)
 $('#dismiss').onclick=()=>{showCode(false);source.focus({preventScroll:true})}
 document.addEventListener('pointerdown',e=>{
   if(!notes.contains(e.target)&&!source.contains(e.target))showCode(false)
 })
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape')showCode(false)
 })
 function play(){
   motion.title=paused?'Play motion':'Pause motion'
   motion.setAttribute('aria-label',motion.title)
   motion.querySelector('path').setAttribute('d',paused?'M5 3v14l12-7z':'M5 4h3v12H5zM12 4h3v12h-3z')
   story.classList.toggle('paused',paused)
   overview.play(!paused&&visible&&!document.hidden)
   flow.play(visible&&!document.hidden,paused)
   field.play(position>.36&&!paused&&visible&&!document.hidden)
   view?.pause(paused)
 }
 motion.onclick=()=>{paused=!paused;play()}
 reduce.onchange=()=>{paused=reduce.matches;play()}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;play();warm()}).observe(story)
 document.addEventListener('visibilitychange',play)
 play()
 function hit(e){
   const r=poster.getBoundingClientRect()
   const w=Math.min(r.width,r.height*poster.naturalWidth/poster.naturalHeight)
   const h=w*poster.naturalHeight/poster.naturalWidth
   const x=(e.clientX-r.left-r.width/2)/w+.5
   const y=(e.clientY-r.top-r.height/2)/h+.5
   const keys=stops[index].keys
   if(keys.length===1)return x>.08&&x<.92&&y>.06&&y<.94?keys[0]:''
   let found='',best=.25
   for(const key of keys){
     const [cx,cy]=layout[key],d=Math.hypot(x-cx,y-cy)
     if(d<best){found=key;best=d}
   }
   return found
 }
 const pick=key=>entries[key]?.click()
 poster.onpointermove=e=>focus(hit(e))
 poster.onpointerleave=()=>focus('')
 poster.onclick=e=>pick(hit(e))
 function fallback(){
   story.classList.add('fallback')
   canvas.hidden=true;poster.hidden=index===0
 }
 if(!canvas.getContext('webgl2',{antialias:true,alpha:true}))return fallback()
 import('./stage.js').then(({setup})=>{
   view=setup(canvas,poster,entries,focus,pick,stops,(i,src)=>{
     flow.capture(i,src)
     relay.capture(i,src)
   })
   view.pause(paused)
   view.seek(position)
   warm()
 }).catch(e=>{console.error(e);fallback()})
}
