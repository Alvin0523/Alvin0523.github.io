import {animate} from 'animejs'

const home=document.querySelector('#welcome')
const el=selector=>home.querySelector(selector)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const subject=el('.subject strong')
const phrases=['embodied AI','robot learning']
let typing
function typewriter(){
  clearTimeout(typing)
  if(reduced.matches){
    subject.textContent='embodied AI and robot learning.'
    return
  }
  let word=0, length=phrases[word].length, deleting=true
  subject.textContent=phrases[word]
  function step(){
    length+=deleting?-1:1
    subject.textContent=phrases[word].slice(0,length)
    let delay=deleting?68:110
    if(!length){
      word=(word+1)%phrases.length
      deleting=false
      delay=280
    }else if(length===phrases[word].length){
      deleting=true
      delay=2600
    }
    typing=setTimeout(step,delay)
  }
  typing=setTimeout(step,2600)
}
typewriter()

const portrait=el('.portrait'), selected=el('#selected'), stage=el('.work-stage')
const items=JSON.parse(stage.dataset.selection)
const covers=[...portrait.querySelectorAll('img')]
const mobile=matchMedia('(max-width:760px)')
const pause=el('.pause'), title=el('.project-title'), active=el('.active-robot')
const wrap=i=>((i%items.length)+items.length)%items.length
const travel={position:0}
let view, paused=reduced.matches, visible=false, hovering=false
let timer,transition,queued=0,width,height,committed=0

// One continuous coordinate around the ring, including the last-to-first move.
// The lightweight fallback follows the same path and scale as the live scene.
function layout(){
  const narrow=mobile.matches
  const slots=items.map((item,i)=>{
    const distance=wrap(i-travel.position+items.length/2)-items.length/2
    const proximity=Math.max(0,1-Math.abs(distance))
    const focus=proximity*proximity*(3-2*proximity)
    const x=distance*(narrow?.86:.358)
    const y=.04+.042*(1-focus)
    const scale=.52+.48*focus
    const inView=Math.abs(x)<.69
    const cover=covers[i]
    if(transition||!portrait.classList.contains('live')){
      cover.style.opacity=inView?1:0
      if(inView){
        cover.style.transform='translate('+x*width+'px,'+(-y+.04*scale)*height+'px) scale('+scale+')'
      }
    }
    return {x,y,scale,inView}
  })
  view?.place(slots,transition?-1:committed)
}
function measure(){
  width=portrait.clientWidth
  height=portrait.clientHeight
  covers.forEach((cover,i)=>{
    const tall=['g1','airbot','burger','scout'].includes(items[i].model)
    cover.style.height=(tall?Math.min(height,width*1.6):Math.min(height,width*(mobile.matches?.9:.465)))+'px'
  })
  view?.size(width,height,mobile.matches)
  layout()
}
new ResizeObserver(measure).observe(portrait)
measure()

function restart(){
  clearTimeout(timer)
  if(transition||!visible||paused||hovering||document.hidden||active.matches(':focus')||title.matches(':focus'))return
  timer=setTimeout(()=>select(1),4400)
}
function playback(){
  pause.setAttribute('aria-label',paused?'Play rotation':'Pause rotation')
  view?.motion(!paused)
  restart()
}
function caption(i){
  const item=items[i]
  title.href=active.href=item.href
  active.setAttribute('aria-label',item.name)
  title.querySelector('span').textContent=item.name
}
function select(direction){
  if(transition){queued=direction;return}
  clearTimeout(timer)
  const target=committed+direction
  const next=wrap(target)
  let changed=false
  const finish=()=>{
    committed=next
    travel.position=next
    transition=null
    caption(next)
    title.style.opacity=''
    active.removeAttribute('inert')
    title.removeAttribute('inert')
    layout()
    if(queued){
      const d=queued
      queued=0
      select(d)
    }else restart()
  }
  if(reduced.matches){finish();return}
  active.setAttribute('inert','')
  title.setAttribute('inert','')
  transition=animate(travel,{
    position:target,duration:1150,ease:'inOut(3)',
    onUpdate:()=>{
      const fraction=Math.abs(travel.position-committed)
      if(!changed&&fraction>=.5){caption(next);changed=true}
      title.style.opacity=Math.min(1,Math.abs(1-2*fraction)*1.35)
      layout()
    },
    onComplete:finish
  })
}
for(const direction of [-1,1]){
  home.querySelectorAll(direction===1?'.next':'.prev').forEach(btn=>btn.onclick=()=>select(direction))
}
pause.onclick=()=>{paused=!paused;playback()}
for(const node of [active,title]){
  node.onpointermove=e=>{if(e.pointerType==='mouse'&&!hovering){hovering=true;restart()}}
  node.onpointerleave=()=>{hovering=false;restart()}
}
let touch
stage.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
stage.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=touch.clientX-e.changedTouches[0].clientX
  const dy=touch.clientY-e.changedTouches[0].clientY
  if(Math.abs(dx)>Math.max(44,Math.abs(dy)*1.4))select(Math.sign(dx))
  touch=null
},{passive:true})
selected.addEventListener('focusin',restart)
selected.addEventListener('focusout',()=>setTimeout(restart))
document.addEventListener('visibilitychange',restart)
reduced.onchange=()=>{paused=reduced.matches;typewriter();playback()}
playback()

// Warm the neighboring meshes as the visitor reaches the bio. Never swap the
// renderer in mid-move. If WebGL is unavailable the ring remains navigable.
async function startViewer(){
  const canvas=el('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return
  const {createPortrait}=await import('./portrait.js')
  const ready=()=>{
    if(!transition&&!portrait.classList.contains('live')){
      portrait.classList.add('live')
      restart()
    }
  }
  view=createPortrait(canvas,context,items,ready)
  canvas.addEventListener('viewerfallback',()=>{view=null;layout()})
  canvas.addEventListener('webglcontextlost',()=>{
    portrait.classList.remove('live')
    view=null
    layout()
  })
  measure()
  playback()
}
const prepare=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  prepare.disconnect()
  startViewer().catch(()=>portrait.classList.remove('live'))
},{rootMargin:'0px 0px 75% 0px'})
prepare.observe(selected)
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.65
  restart()
},{threshold:[0,.65]}).observe(selected)
