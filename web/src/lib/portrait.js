import {PlaneGeometry,CanvasTexture,MeshBasicMaterial,LatheGeometry,Mesh,Vector2,Box3,Group,Vector3,Scene,WebGLRenderer,OrthographicCamera,DirectionalLight,HemisphereLight,MeshStandardMaterial,PMREMGenerator} from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {assemble,angles} from './stage.js'

// The public description defines mid360_link but ships it without visuals.
// A dark optical housing fills the sensor recess in the selected work viewer only.
function housing(link){
 const profile=[[0,-.003],[.032,-.003],[.034,0],[.034,.009],[.033,.01],
   [.033,.012],[.034,.013],[.034,.049],[.033,.055],[.031,.057],[.029,.058],
   [.029,.059],[.031,.06],[.029,.063],[.024,.066],[0,.067]]
 const shell=new Mesh(new LatheGeometry(profile.map(([r,h])=>new Vector2(r,h)),80),
   new MeshStandardMaterial({color:0x121624,roughness:.19,metalness:.47}))
 shell.rotation.x=Math.PI/2
 shell.scale.set(1.35,1.21,1.31)
 shell.position.x=.017
 link.add(shell)
}

async function prepare(item){
 const key=item.model
 const model=await assemble(key,item.src)
 model.pose(0,1)
 const pivot=new Group(),anchor=new Group()
 pivot.add(model.root)
 const box=new Box3().setFromObject(pivot,true)
 pivot.position.sub(box.getCenter(new Vector3()))
 anchor.add(pivot)
 const [yaw,tilt]=angles[key]
 anchor.rotation.set(tilt,yaw,0,'XYZ')
 const bounds=new Box3().setFromObject(anchor,true),size=bounds.getSize(new Vector3())
 const center=bounds.getCenter(new Vector3())
 if(key==='g1'){
   const graphite=new MeshStandardMaterial({color:0x1c212b,metalness:.36,roughness:.31})
   const silver=new MeshStandardMaterial({color:0xabb4bf,metalness:.38,roughness:.46})
   anchor.traverse(node=>{
     if(!node.isMesh)return
     node.material=node.material.color.r<.28?graphite:silver
     node.geometry.deleteAttribute('normal')
     node.geometry=mergeVertices(node.geometry,1e-6)
     node.geometry.computeVertexNormals()
   })
   housing(model.robot.links.mid360_link)
   center.x=model.robot.links.head_link.getWorldPosition(new Vector3()).x
 }
 return {anchor,model,size,key,yaw,tilt,center}
}

export function createPortrait(canvas,context,items,onReady){
 const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,.5,-.5,.01,120)
 camera.position.z=40
 const env=new RoomEnvironment(),pmrem=new PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(env,.04,.1,100,{size:64}).texture
 scene.environmentIntensity=.48
 env.dispose()
 pmrem.dispose()
 const keyLight=new DirectionalLight(0xfffaf6,1.74),rim=new DirectionalLight(0xc2dafa,2.42)
 keyLight.position.set(-3,5,4)
 rim.position.set(4,2,-4)
 scene.add(keyLight,rim,new HemisphereLight(0xe9f4ff,0xc0b2a9,.92))
 // One soft contact shadow per platform shares the same footprint texture.
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const ctx=shade.getContext('2d')
 const gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'rgba(20,37,40,.25)')
 gradient.addColorStop(.44,'rgba(20,37,40,.12)')
 gradient.addColorStop(1,'rgba(20,37,40,0)')
 ctx.fillStyle=gradient
 ctx.fillRect(0,0,128,128)
 const shadowMaterial=new MeshBasicMaterial({map:new CanvasTexture(shade),transparent:true,depthWrite:false})
 const plane=new PlaneGeometry()
 const models=new Map()
 let slots=[],focus=0,aspect=1,mobile=false,live=true,moving=true,dirty=true
 let last=0,stopped=false
 const limit=context.getParameter(context.MAX_TEXTURE_SIZE)<8192?1150:1700
 canvas.addEventListener('webglcontextlost',()=>{stopped=true})
 new IntersectionObserver(([entry])=>{live=entry.isIntersecting;dirty=true}).observe(canvas)

 function render(now){
   if(stopped)return
   requestAnimationFrame(render)
   if(!live||!slots.length||(!dirty&&(!moving||focus<0||now-last<32)))return
   const delta=Math.min(.08,(now-last)/1000)
   last=now
   let complete=true
   for(const [i,slot] of slots.entries()){
     const obj=models.get(i)
     if(!obj){if(slot.inView)complete=false;continue}
     const {anchor,model,size,key,yaw,center}=obj
     anchor.visible=obj.shadow.visible=slot.inView
     if(!slot.inView)continue
     const fit=Math.min((mobile?.77:.40)*aspect/size.x,.545/size.y)*slot.scale
     anchor.scale.setScalar(fit)
     anchor.position.set(slot.x*aspect-center.x*fit,slot.y-center.y*fit,0)
     const hovering=key==='kraken'||key==='omninxt'
     obj.shadow.position.set(slot.x*aspect,slot.y-size.y*fit*.49-(hovering?.044:0)*slot.scale,-3)
     obj.shadow.scale.set(size.x*fit*1.22,.082*slot.scale,1)
     // A robot holds its last pose as it leaves focus, with no joint resets.
     if(i===focus&&moving){
       obj.time+=delta
       const t=obj.time
       anchor.rotation.y=yaw+.09*Math.sin(.59*t)
       if(key==='g1'){
         model.pose(t*.63+3.7)
         model.robot.setJointValue('waist_yaw_joint',.11*Math.sin(.96*t))
       }else model.pose(t,1)
     }
   }
   if(complete){
     renderer.render(scene,camera)
     if(focus>=0)onReady()
   }else if(canvas.parentNode.classList.contains('live')){
     canvas.parentNode.classList.remove('live')
   }
   dirty=false
 }
 // Give the first visible trio priority, then prepare the rest in travel order.
 // Keep all nine in one scene to avoid parsing assets at each advance.
 async function load(i){
   const obj=await prepare(items[i])
   obj.time=0
   obj.anchor.visible=false
   obj.shadow=new Mesh(plane,shadowMaterial)
   obj.shadow.visible=false
   scene.add(obj.anchor,obj.shadow)
   models.set(i,obj)
   dirty=true
 }
 async function preload(){
   const order=[0,1,items.length-1,2,items.length-2,...items.slice(3,-2).map((_,i)=>i+3)]
   await Promise.all(order.splice(0,3).map(load))
   for(const i of order){
     if(stopped)return
     await new Promise(resolve=>setTimeout(resolve,110))
     await load(i)
   }
 }
 preload().catch(()=>{
   stopped=true
   canvas.parentNode.classList.remove('live')
   canvas.dispatchEvent(new Event('viewerfallback'))
 })
 requestAnimationFrame(render)
 return {
   place(next,index){slots=next;focus=index;dirty=true},
   motion(value){moving=value;dirty=true},
   size(w,h,narrow){
     mobile=narrow
     renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,limit/Math.max(w,h)))
     renderer.setSize(w,h,false)
     aspect=w/h
     camera.left=-aspect/2;camera.right=aspect/2
     camera.updateProjectionMatrix()
     dirty=true
   }
 }
}
