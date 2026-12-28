import {animate,createTimeline,createLayout,stagger} from 'animejs'
import {smooth} from './trajectory.js'

// A direct selection jumps the scroll position behind a shared image zoom.
export function setupOverview(story,reduce,onJump){
 const map=story.querySelector('#overview')
 const nodes=[...map.querySelectorAll('[data-target]')]
 const captions=[...map.querySelectorAll('[data-caption]')]
 const minis=nodes.map(n=>n.querySelector('.mini'))
 const labels=nodes.map(n=>n.querySelector('strong'))
 const titles=nodes.map(n=>n.querySelector('.board-label'))
 const assembly=createTimeline({autoplay:false})
   .add(minis,{scale:[.22,1],opacity:[0,1],rotate:[-26,0],
     delay:stagger([0,100],{from:'center'}),duration:235,ease:'out(3)'},660)
   .add(titles,{y:[14,0],opacity:[0,1],delay:stagger([0,110],{from:'center'}),duration:190,ease:'out(3)'},700)
   .add(map.querySelector('.orbit-caption'),{opacity:[0,1],y:[8,0],duration:170},830)
 // Auto Layout carries a single focus mark between differently sized labels.
 const marker=document.createElement('i')
 marker.className='active-mark'
 marker.setAttribute('aria-hidden','true')
 let markerLayout
 const stage=story.querySelector('.scene')
 const plate=story.querySelector('.narrative')
 const back=story.querySelector('#all-robots')
 let active=nodes.findIndex(n=>n.dataset.key==='g1')
 if(active<0)active=0
 let enabled=false,playing=false,hover=false,timer,fly,flight
 function cycle(){
   clearTimeout(timer)
   if(!enabled||!playing||hover||map.contains(document.activeElement))return
   timer=setTimeout(()=>choose((active+1)%nodes.length),4200)
 }
 function choose(i){
   const move=()=>labels[i].append(marker)
   if(enabled&&playing&&!reduce.matches&&i!==active&&!map.hidden){
     markerLayout??=createLayout(map.querySelector('.orbit'),{children:marker,duration:440,ease:'inOut(3)'})
     markerLayout.update(move)
   }else move()
   active=i
   nodes.forEach((node,j)=>{
     node.classList.toggle('highlight',i===j)
     captions[j].hidden=i!==j
   })
   if(enabled&&!reduce.matches&&playing){
     animate(captions[i],{opacity:[0,1],y:[6,0],duration:320,ease:'out(3)'})
   }
   cycle()
 }
 function stopFlight(){
   flight?.cancel()
   fly?.remove()
   fly=flight=null
 }
 function scatter(except){
   // Leave the selected image to the shared zoom. Move the other miniatures
   // out from the same centre as the scroll-driven transition.
   const layer=map.querySelector('.orbit').cloneNode(true)
   layer.classList.add('orbit-exit')
   layer.inert=true
   layer.children[except].style.visibility='hidden'
   story.append(layer)
   const exit=layer.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.28)'}],{duration:350,easing:'ease-out'})
   exit.onfinish=()=>layer.remove()
 }
 function jump(i,returning,keyboard){
   stopFlight()
   const node=nodes[i],mini=node.querySelector('img')
   const instant=reduce.matches||!playing||!mini.complete
   choose(i)
   const from=(returning?stage:mini).getBoundingClientRect()
   if(!returning&&!instant)scatter(i)
   hover=false
   onJump(returning?0:Number(node.dataset.target))
   const target=returning?mini:stage
   const to=target.getBoundingClientRect()
   if(keyboard)(returning?node:back).focus({preventScroll:true})
   if(instant||!from.width||!to.width||!mini.naturalHeight)return
   fly=mini.cloneNode()
   fly.className='flying-model'
   fly.setAttribute('aria-hidden','true')
   document.body.append(fly)
   const ratio=mini.naturalWidth/mini.naturalHeight
   const fit=r=>Math.min(r.width,r.height*ratio)
   const transform=r=>'translate('+ (r.left+r.width/2)+'px,'+(r.top+r.height/2)+'px) translate(-50%,-50%) scale('+fit(r)/400+')'
   flight=fly.animate([
     {transform:transform(from),opacity:1},
     {transform:transform(to),opacity:1,offset:.78},
     {transform:transform(to),opacity:0}
   ],{duration:740,easing:'cubic-bezier(.42,0,.18,1)'})
   flight.onfinish=stopFlight
   const destination=returning?map:stage
   destination.animate([{opacity:0},{opacity:0,offset:.34},{opacity:1}],{duration:680})
   if(returning)map.querySelector('.orbit').animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:660,easing:'ease-out'})
   if(!returning)plate.animate([{opacity:0,transform:'translateX(-24px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'})
 }
 nodes.forEach((node,i)=>{
   // Scrolling the map under a stationary pointer should not steal focus.
   node.onpointermove=e=>{
     if(e.pointerType==='touch'||hover&&active===i)return
     hover=true
     choose(i)
   }
   node.onpointerleave=()=>{hover=false;cycle()}
   node.onfocus=()=>choose(i)
   node.onclick=captions[i].onclick=e=>jump(i,false,e.detail===0)
   captions[i].onpointermove=()=>{hover=true;cycle()}
   captions[i].onpointerleave=()=>{hover=false;cycle()}
 })
 map.onfocusout=()=>queueMicrotask(cycle)
 back.onclick=e=>{
   const i=nodes.findIndex(node=>node.dataset.key===story.dataset.chapter)
   if(i>=0)jump(i,true,e.detail===0)
   else onJump(0)
 }
 choose(active)
 return {
   play(value){
     playing=value
     cycle()
   },
   seek(value){
     const amount=smooth(.37,.04,value)
     const interactive=amount>.84
     if(value%1&&flight)stopFlight()
     if(interactive!==enabled){
       enabled=interactive
       hover=false
       map.inert=!enabled
       cycle()
     }
     map.hidden=!amount
     if(!amount)return
     assembly.seek(1000-380*value)
     map.style.opacity=amount
     map.querySelector('.orbit').style.scale=String(1+.24*(1-amount))
   }
 }
}
