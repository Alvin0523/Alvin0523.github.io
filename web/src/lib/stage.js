import {createTimeline} from 'animejs'
import 'animejs/adapters/three'
import {assembly} from './assembly.js'
import {layout} from './sceneLayout.js'
import {carMotion,krakenMotion,piperMotion,scoutMotion} from './motion.js'
import {trackedPlatform,platform,scoutRiser,tabletop,wristCamera} from "./hardware.js"
import {Raycaster,Box3,Group,Vector3,WebGLRenderer,Scene,OrthographicCamera,HemisphereLight,DirectionalLight} from 'three'
import {loader,robot} from './robots.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const center=(group)=>{
 const box=new Box3().setFromObject(group,true)
 group.position.sub(box.getCenter(new Vector3()))
 return box.getSize(new Vector3())
}
export async function assemble(key,src){
 if(key==='omninxt'){
   const {loadDescription}=await import('./g1.js')
   const root=await loadDescription(src,'omninxt.urdf')
   return {root,pose:t=>{
     for(let j=0;j<4;j++)root.setJointValue('joint'+j,(j<2?-1:1)*t*18)
   }}
 }
 if(['lucy','kevin','phoenix','poseidon'].includes(key)){
   const {scene:root}=await loader.loadAsync(src)
   const treated=new Set()
   root.traverse(o=>{
     if(!o.isMesh)return
     if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
     for(const mat of [].concat(o.material)){
       if(treated.has(mat))continue
       treated.add(mat)
       if(key==='phoenix')mat.color.set(0x475665)
       if(key==='lucy'||key==='kevin')mat.color.multiplyScalar(.78)
       mat.metalness=Math.min(.36,mat.metalness)
       mat.roughness=Math.max(.34,mat.roughness)
     }
   })
   return {root,pose:()=>{}}
 }
 if(key==='waveshare'){
   const {loadDescription}=await import('./g1.js')
   const [base,cam]=await Promise.all([
     loadDescription(src,'ugv_beast.urdf'),
     loader.loadAsync(src.replace('waveshare.zip','realsense.glb'))
   ])
   return trackedPlatform(base,cam.scene)
 }
 if(key==='g1')return (await import('./g1.js')).loadG1(src)
 if(['waffle','burger','airbot'].includes(key))return platform(key,(await loader.loadAsync(src)).scene)
 if(key==='scout'){
   const [{scene:base},{scene:arm}]=await Promise.all([loader.loadAsync(src),loader.loadAsync(src.replace('scout.glb','piper.glb'))])
   // The Scout export has no materials. Separate its tyres from the deck.
   let deck=true
   base.traverse(obj=>{
     if(!obj.isMesh)return
     obj.material=obj.material.clone()
     obj.material.color.set(deck?0xa1abb6:0x232932)
     obj.material.metalness=.13
     obj.material.roughness=.48
     deck=false
   })
   const root=new Group(),parts=new Group()
   root.add(parts)
   parts.add(base,arm)
   scoutRiser(parts)
   arm.position.set(.065,.241,0)
   const pose=scoutMotion(arm)
   pose(0)
   const size=center(parts)
   root.scale.setScalar(3.05/Math.max(size.x,size.y,size.z))
   return {root,pose}
 }
 const id={kraken:0,piper:1,car:2}[key]
 const model=await robot(id,src)
 if(id===1){
   // Keep the base fixed and frame the full reach of the recorded arm.
   const frame=model.scene
   frame.position.set(0,0,0)
   tabletop(frame)
   wristCamera(frame,(await loader.loadAsync(src.replace('piper.glb','realsense.glb'))).scene)
   const response=await fetch(new URL('../lab/episode33.json',new URL(src,document.baseURI)))
   if(!response.ok)throw Error('PiPER joint recording unavailable')
   const pose=piperMotion(model,await response.json())
   pose(0)
   center(frame)
   return {root:model.root,pose}
 }
 if(id===0){
   const pose=krakenMotion(model)
   return {root:model.root,pose,separate:assembly(model.scene)}
 }
 return {root:model.root,pose:carMotion(model)}
}

import {Mesh,PlaneGeometry,CanvasTexture,MeshBasicMaterial} from 'three'

function penumbra(){
 const texture=document.createElement('canvas')
 texture.width=texture.height=128
 const ctx=texture.getContext('2d')
 const grad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [at,alpha] of [[0,.65],[.42,.39],[.7,.13],[1,0]])grad.addColorStop(at,'rgba(8,16,32,'+alpha+')')
 ctx.fillStyle=grad
 ctx.fillRect(0,0,128,128)
 return new CanvasTexture(texture)
}
// Positions are in the viewer plane. All hardware stays in its native
// joint hierarchy. Display scales are independent for each platform.
export const angles={
 lucy:[-.68,.32],kraken:[-.7,.26],kevin:[.72,.31],poseidon:[-.54,.3],phoenix:[-.58,.34],
 car:[-.81,.35],omninxt:[-.64,.37],waffle:[-.73,.43],burger:[-.68,.28],waveshare:[-.68,.32],
 scout:[.67,.17],piper:[-.65,.26],airbot:[.48,.21],g1:[-2.1,.14]
}
export function setup(canvas,poster,entries,onFocus,onPick,stops,capture){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true})
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,.01,120)
 camera.position.z=40
 const sun=new DirectionalLight(0xfff4e5,2.75)
 sun.position.set(4,8,5)
 const fill=new DirectionalLight(0xd4e8ff,1.8)
 fill.position.set(-5,3,-2)
 scene.add(sun,fill,new HemisphereLight(0xf6faff,0xd9e1ed,1.45))
 // Animate one parent in camera space. All robot joints, the manual orbit
 // and the measured transforms of the meshes remain in their local frames.
 const dock=new Group()
 scene.add(dock)
 const arrive=createTimeline({autoplay:false})
   .add(dock,{rotateY:[-22,0],rotateX:[-5,0],rotateZ:[-4,0],scale:[.93,1],duration:158,ease:'out(2)'},320)
   .add(dock,{rotateY:[0,22],rotateX:[0,5],rotateZ:[0,4],scale:[1,.93],duration:158,ease:'in(2)'},522)
 const texture=penumbra(),ray=new Raycaster()
 const models=new Map(),requests=new Map()
 const hand=document.querySelector('#hand'),inspect=document.querySelector('#inspect')
 const dialog=document.querySelector('#urdf-view')
 let index=-1,position=0,featured='',explode=false,separation=0
 const layers=document.getElementById('layers')
 function unfold(active){
   explode=active
   layers.setAttribute('aria-pressed',String(active))
   layers.title=active?'Reassemble Kraken':'Exploded view'
   invalidate()
 }
 layers.onclick=()=>unfold(!explode)
 let keys=[],focus='',zoom=1,closeup=false,paused=true,visible=true
 let last=0,frame,drag,clock=0,width=1,height=1
 let maxRatio=1.65,slowFrames=0
 function resize(){
   width=canvas.clientWidth;height=canvas.clientHeight
   renderer.setPixelRatio(Math.min(maxRatio,devicePixelRatio))
   renderer.setSize(width,height,false)
   invalidate()
 }
 function invalidate(){if(!frame)frame=requestAnimationFrame(draw)}
 function load(key){
   if(requests.has(key))return requests.get(key)
   const promise=assemble(key,entries[key].dataset.src).then(model=>{
     model.pose(0)
     const anchor=new Group(),pivot=new Group()
     pivot.add(model.root)
     const bounds=new Box3().setFromObject(pivot,true)
     pivot.position.sub(bounds.getCenter(new Vector3()))
     anchor.add(pivot)
     const shade=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
     const [yaw,tilt]=angles[key]
     anchor.rotation.set(tilt,yaw,0,'XYZ')
     const size=new Box3().setFromObject(anchor,true).getSize(new Vector3())
     dock.add(anchor,shade)
     models.set(key,{...model,anchor,pivot,shade,size,yaw,tilt,elapsed:0})
     anchor.visible=shade.visible=false
     update()
   }).catch(e=>{console.error('Model unavailable',key,e);update()})
   requests.set(key,promise)
   return promise
 }
 function update(){
   if(index<0)return
   const ready=keys.every(key=>models.has(key))
   poster.hidden=ready||!index
   canvas.style.visibility=ready&&index>0?'visible':'hidden'
   layers.hidden=index!==1||!ready
   const available=keys[0]==='g1'&&models.has('g1')
   inspect.disabled=hand.disabled=!available
   invalidate()
 }
 function draw(now){
   frame=0
   if(index<=0||!visible||document.hidden||dialog.open||!width||!height){last=0;return}
   if(!paused&&last&&now-last<31){invalidate();return}
   const dt=paused||!last?0:Math.min(.25,(now-last)/1000)
   if(dt>.09&&maxRatio>.8){
     if(++slowFrames>=5){
       maxRatio=Math.max(.8,Math.min(maxRatio,devicePixelRatio)*.78)
       slowFrames=0
       resize()
     }
   }else slowFrames=0
   last=now
   clock+=dt
   const aspect=width/height
   camera.left=-aspect/2;camera.right=aspect/2
   camera.top=.5;camera.bottom=-.5
   camera.updateProjectionMatrix()
   for(const [key,m] of models){
     const {anchor,shade,size}=m
     anchor.visible=shade.visible=keys.includes(key)
     if(!anchor.visible)continue
     const amount=paused?1:1-Math.exp(-dt*11)
     const [x,y,w]=layout[key]||[.5,.5,.84]
     const fleet=keys.length===5
     const limit=fleet?(key==='lucy'?.38:key==='phoenix'?.23:.29):.66
     const solo=Math.min(aspect*(key==='car'?.72:.86)/size.x,(key==='g1'?.88:.78)/size.y)
     const group=Math.min(aspect*w/size.x,limit/size.y)
     const multi=Number(keys.length>1)
     const fit=multi?group:solo
     const selected=focus===key
     let scale=fit*zoom*(selected?1.035:1)
     if(m.separate){
       const dest=explode&&index===1?1:0
       separation+=(dest-separation)*amount
       if(Math.abs(dest-separation)<.003)separation=dest
       m.separate(separation)
       scale*=1-.21*separation
     }
     m.elapsed+=dt
     m.pose(m.elapsed,1)
     const floating=['lucy','kevin','kraken','phoenix','omninxt'].includes(key)
     anchor.rotation.set(m.tilt+(m.separate?.1*separation:0),m.yaw+(drag||m.manual?0:.065*Math.sin(clock*.61+x*3)),0,'XYZ')
     anchor.scale.setScalar(scale)
     const baseline=(.5-y)*multi*zoom
     anchor.position.set((x-.5)*multi*zoom*aspect,baseline+(floating?.013*Math.sin(m.elapsed*1.9+x*6):0),0)
     if(closeup&&key==='g1'){
       // Track the palm as the arm reaches and grips.
       anchor.scale.setScalar(Math.min(aspect*3.2,3.7)*zoom/size.y)
       anchor.position.sub(m.hand.getWorldPosition(new Vector3()))
       shade.visible=false
     }
     shade.position.set(anchor.position.x,baseline-size.y*scale*.45-(floating?.026:0),-6)
     shade.scale.set(size.x*scale*1.18,size.x*scale*.19,1)
     shade.material.opacity=(selected?.5:floating?.30:.44)*clamp(1-Math.abs(position-index)*25,0,1)
   }
   renderer.render(scene,camera)
   if(Math.abs(position-index)>=.16&&poster.hidden)capture(index,canvas)
   if(!paused&&Math.abs(position-index)<.18)invalidate()
 }
 function hit(e){
   const rect=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera)
   for(const key of keys){
     const model=models.get(key)
     if(model?.anchor.visible&&ray.intersectObject(model.root,true).length)return key
   }
   return ''
 }
 let pending=0
 canvas.onpointerdown=e=>{
   if(e.button!==0)return
   const key=hit(e)
   const m=models.get(key||featured)
   if(!m)return
   drag={m,key,x:e.clientX,y:e.clientY,yaw:m.anchor.rotation.y,tilt:m.tilt,moved:false}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(!drag){
     if(!pending&&e.pointerType!=='touch')pending=requestAnimationFrame(()=>{
       pending=0
       if(drag||!canvas.matches(":hover"))return
       const key=hit(e)
       canvas.style.cursor=key?'pointer':'grab'
       onFocus(key)
     })
     return
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(Math.hypot(dx,dy)<6)return
   drag.moved=true
   drag.m.manual=true
   drag.m.yaw=drag.yaw+dx*.012
   drag.m.tilt=clamp(drag.tilt+dy*.01,-1.35,1.4)
   invalidate()
 }
 canvas.onpointerup=e=>{
   if(drag&&!drag.moved&&drag.key){
     onPick(drag.key)
   }
   drag=null
 }
 canvas.onpointerleave=()=>onFocus('')
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
   if(e.key==='Home')reset()
   if(e.key==='Enter')onPick(focus||featured)
   if(!e.key.startsWith('Arrow'))return
   const model=models.get(focus||featured)
   if(!model)return
   e.preventDefault()
   model.manual=true
   model.yaw+=e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0
   model.tilt=clamp(model.tilt+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0),-1.35,1.4)
   invalidate()
 }
 function reset(){
   if(explode)unfold(false)
   zoom=1;closeup=false;drag=null
   for(const key of keys){
     const m=models.get(key)
     if(m){[m.yaw,m.tilt]=angles[key];m.manual=false;m.elapsed=0}
   }
   hand.textContent='Explore Dex3'
   invalidate()
 }
 for(const [id,by] of [['zoom-in',.16],['zoom-out',-.16]]){
   document.getElementById(id).onclick=()=>{zoom=clamp(zoom+by,.68,2.1);invalidate()}
 }
 document.querySelector('#reset-view').onclick=reset
 inspect.onclick=async()=>{if(models.has('g1'))(await import('./inspector.js')).inspectG1(models.get('g1').robot)}
 hand.onclick=()=>{closeup=!closeup;hand.textContent=closeup?'Full robot':'Explore Dex3';invalidate()}
 new ResizeObserver(resize).observe(canvas)
 new IntersectionObserver(([item])=>{visible=item.isIntersecting;invalidate()}).observe(canvas)
 document.addEventListener('visibilitychange',invalidate)
 dialog.addEventListener('close',invalidate)
 return {
   seek(value){
     position=value
     const next=Math.round(position)
     arrive.seek((.5+position-next)*1000)
     if(index!==next){
       index=next
       keys=stops[index].keys
       featured=keys[0]
       focus=''
       reset()
       keys.forEach(load)
       update()
     }
     // Once the model has given way to the point field, keep the 3D
     // renderer idle until it needs to be visible or a new model loads.
     if(Math.abs(position-index)<.23)invalidate()
   },
   warm(i){stops[i]?.keys.forEach(load)},
   pause(value){paused=value;last=0;invalidate()},
   focus(key){focus=key;invalidate()}
 }
}
