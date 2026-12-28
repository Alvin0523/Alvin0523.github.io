import {createTimeline} from 'animejs'
import {smooth} from './trajectory.js'

// A pair of moving renders joins two consecutive Three.js scenes. Cache a
// pose from the renderer where available, including the visitor's rotation.
// The posters fill in while the next URDF is being fetched or without WebGL.
export function createRelay(story,stops){
 const viewport=story.querySelector('.scene')
 const layer=story.querySelector('#relay')
 const items=[...layer.querySelectorAll('figure')]
 const frames=new Map()
 const shots=items.map(item=>item.querySelector('canvas'))
 const phase={exit:0,enter:0,lift:0}
 const crossing=createTimeline({autoplay:false})
   .add(phase,{exit:[0,1],duration:317,ease:'inOut(2)'},188)
   .add(phase,{enter:[0,1],duration:308,ease:'inOut(2)'},504)
   .add(phase,{lift:[0,1],duration:280,ease:'out(2)'},240)
   .add(phase,{lift:[1,0],duration:230,ease:'in(2)'},520)
 let width,height,box,left=-1,position=0
 function apply(i,j){
   const item=items[j],stop=stops[i]
   const img=item.querySelector('img')
   img.src=stop.poster
   item.style.setProperty('--tone',stop.color)
   item.style.setProperty('--night',stop.light)
   item.querySelector('figcaption').textContent=stop.name
   const frame=frames.get(i)
   const canvas=shots[j]
   canvas.hidden=!frame
   img.hidden=!!frame
   if(frame){
     canvas.width=frame.width;canvas.height=frame.height
     canvas.getContext('2d').drawImage(frame,0,0)
   }
 }
 function resize(){
   const rect=story.getBoundingClientRect(),r=viewport.getBoundingClientRect()
   width=rect.width;height=rect.height
   box={x:r.x-rect.x+r.width/2,y:r.y-rect.y+r.height/2,w:r.width,h:r.height}
   frames.clear()
   left=-1
   seek(position)
 }
 function capture(i,source){
   if(!i||frames.has(i))return
   const c=document.createElement('canvas')
   c.width=Math.min(850,source.width);c.height=Math.round(c.width*source.height/source.width)
   c.getContext('2d').drawImage(source,0,0,c.width,c.height)
   if(frames.size>=3)frames.delete(frames.keys().next().value)
   frames.set(i,c)
   if(!layer.hidden&&(left===i||left+1===i))apply(i,i-left)
 }
 function seek(value){
   position=value
   const a=Math.floor(value),t=value-a
   if(!t)frames.delete(a)
   if(a<1||Math.min(t,1-t)<.18){
     layer.hidden=true;left=-1
     return
   }
   if(left!==a){
     left=a
     apply(a,0);apply(a+1,1)
   }
   layer.hidden=false
   crossing.seek(t*1000)
   const vertical=width<=840
   const {exit,enter,lift}=phase
   for(let i=0;i<2;i++){
     const x=width*(vertical?.5:i?.735:.265)
     const y=height*(vertical?i?.648:.273:.426)
     const slide=i?smooth(.49,.245,t):smooth(.51,.74,t)
     const v=i?1-enter:exit
     const scale=1-v*(vertical?.33:.36)-.18*slide
     const cx=box.x+(x-box.x)*v+(vertical?0:width*.45*slide*(i?1:-1))
     const cy=box.y+(y-box.y)*v+(vertical?height*.32*slide*(i?1:-1):0)-height*.065*Math.sin(Math.PI*v)
     const item=items[i]
     item.style.width=box.w+'px'
     item.style.height=box.h+'px'
     item.style.transform='translate('+cx+'px,'+cy+'px) translate(-50%,-50%) scale('+scale+') rotate('+((i?-1:1)*slide*13)+'deg)'
     item.style.opacity=i?smooth(.265,.48,t):smooth(.735,.52,t)
     const label=item.querySelector('figcaption')
     label.style.opacity=lift
     label.style.transform='scale('+(1/scale)+')'
   }
 }
 new ResizeObserver(resize).observe(story)
 resize()
 return {capture,seek}
}
