import {animate,createTimeline,onScroll,stagger} from 'animejs'

export function setupCover(story,count,reduce,onProgress){
 const journey=story.parentElement
 const camera={position:0}
 const timeline=createTimeline({autoplay:false})
 // Hold each completed composition long enough to explore, with reversible
 // camera moves in between. Native scroll remains in control throughout.
 for(let i=1;i<count;i++){
   timeline.add(camera,{position:[i-1,i],duration:850,ease:'inOut(1.25)'},(i-1)*1000+75)
 }
 journey.classList.add('enhanced')
 let step=0,raf=0,previous=-1,idle,settling,anchor
 const pose={value:0}
 // Keep the native scroll offset. When input stops mid-transform, finish
 // the composition, then blend back into the timeline on the next scroll.
 function rest(raw){
   const goal=Math.round(raw)
   if(pose.value===goal)return
   settling=animate(pose,{value:goal,duration:380,ease:'inOut(2)',
     onUpdate:()=>{
       anchor={raw,offset:pose.value-camera.position}
       onProgress(pose.value,raw)
     }
   })
 }
 function render(){
   raf=0
   const rect=journey.getBoundingClientRect()
   step=(rect.height-story.offsetHeight)/(count-1+.25)
   const raw=Math.min(count-1,Math.max(0,-rect.top/step))
   story.classList.toggle('departed',rect.bottom<story.offsetHeight-1)
   if(raw===previous)return
   clearTimeout(idle)
   settling?.pause()
   previous=raw
   timeline.seek(raw*1000)
   let offset=0
   if(anchor){
     const distance=Math.abs(raw-anchor.raw)
     if(distance>=.42||Math.floor(raw)!==Math.floor(anchor.raw))anchor=null
     else offset=anchor.offset*(1-distance/.42)
   }
   pose.value=reduce.matches?Math.round(raw):Math.min(Math.ceil(raw),Math.max(Math.floor(raw),camera.position+offset))
   onProgress(pose.value,raw)
   if(!reduce.matches&&pose.value!==Math.round(raw)&&!story.hasAttribute('data-scrubbing')){
     idle=setTimeout(()=>rest(raw),350)
   }
 }
 function refresh(){
   previous=-1;anchor=null
   render()
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(render)}
 function go(i,instant=false){
   if(instant)anchor=null
   const top=journey.getBoundingClientRect().top+scrollY+step*(i>=count?count+.25:Math.max(0,i))
   window.scrollTo({top,behavior:instant||reduce.matches?'instant':'smooth'})
   if(instant)render()
 }
 render()
 // The observer drives the entire pinned interval, including its boundaries.
 // Direct jumps and the scrubber also render synchronously to avoid a stale frame.
 onScroll({target:journey,enter:'start start',leave:'start end',
   onUpdate:schedule,onEnter:schedule,onLeave:schedule,onResize:schedule})
 // Home, End and browser restoration can skip the whole observed range
 // in one event. Neither outside endpoint is an observer update.
 window.addEventListener('scroll',()=>{
   if(scrollY<=1||scrollY>=step*(count-1))schedule()
 },{passive:true})
 new ResizeObserver(refresh).observe(story)
 reduce.addEventListener('change',refresh)
 // Below the viewer, keep the project rows and stack tied to their own
 // viewport positions so the reverse journey reassembles them in order.
 const reveals=[]
 function exhibits(){
   for(const animation of reveals)animation.revert()
   reveals.length=0
   if(reduce.matches)return
   for(const [selector,offset] of [['#research a',44],['.examples>a',72],['.stack-grid article',36]]){
     const nodes=[...document.querySelectorAll(selector)]
     for(const node of nodes){
       const children=[...node.querySelectorAll('li, .field, h3, p')]
       const reveal=createTimeline({autoplay:onScroll({target:node,enter:'end start',leave:'65% start',sync:true})})
         .add(node,{y:[offset,0],opacity:[.12,1],rotateX:[12,0],duration:660,ease:'out(2)'},0)
       if(children.length)reveal.add(children,{
         scale:[.9,1],x:[10,0],opacity:[.2,1],delay:stagger(62),duration:480,ease:'out(3)'},70)
       reveals.push(reveal)
     }
   }
 }
 exhibits()
 reduce.addEventListener('change',exhibits)
 return {go,refresh}
}
