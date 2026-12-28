import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {robot,loader} from './robots.js'
import {wristCamera,platform} from './hardware.js'
import {krakenMotion} from './motion.js'

export async function makeRig(canvas,key,base){
 const src=key==='kraken'?base+'models/kraken.glb':base+'rooms/'+key+'.glb'
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,60)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.8,devicePixelRatio))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.79
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromScene(env,.04).texture
 scene.environmentIntensity=.52
 env.dispose();pm.dispose()
 const keyLight=new T.DirectionalLight(0xfff6ed,2.25)
 keyLight.position.set(-2,5,4)
 const edge=new T.DirectionalLight(0xbad5ff,2.7)
 edge.position.set(3,2,-3)
 scene.add(keyLight,edge)
 const pivot=new T.Group()
 scene.add(pivot)
 let update=()=>{},model,body
 if(key==='waffle'){
   const rig=platform('waffle',(await loader.loadAsync(src)).scene)
   body=rig.root
 }else{
   model=await robot({car:2,kraken:0,piper:1}[key],src)
   body=model.root
   if(key==='kraken'){
     const motion=krakenMotion(model)
     update=v=>motion(0,v/100)
   }else if(key==='car')update=v=>model.pose(v)
   else{
     const [cameraMesh,frames]=await Promise.all([loader.loadAsync(base+'rooms/realsense.glb'),fetch(base+'lab/episode33.json').then(r=>r.json())])
     wristCamera(model.scene,cameraMesh.scene)
     update=index=>{
       const [a,b,c,d,e,f,g]=frames[index]
       model.pose([a*1.5,(b+100)*.9,(c-100)*.85,d,e*.65,15+f*1.15,g*.68])
     }
     update(460)
   }
 }
 pivot.add(body)
 const bounds=new T.Box3().setFromObject(body,true)
 const centre=bounds.getCenter(new T.Vector3())
 body.position.sub(centre)
 const ray=new T.Raycaster()
 const labels={car:'MDP · Ackermann steering',piper:'PiPER · Inspect joints',kraken:'Kraken · Thrusters',waffle:'TurtleBot3 · Waffle'}
 let width,height
 const yaw={piper:-.44,car:.65,waffle:.69,kraken:.68}[key]
 pivot.rotation.y=yaw
 const elevation=key==='piper'?.21:.36
 camera.position.set(0,12*Math.sin(elevation),12*Math.cos(elevation))
 camera.lookAt(0,0,0)
 const size=bounds.getSize(new T.Vector3())
 // Keep a stable frame until an articulated link approaches the edge.
 const envelope=new T.Box3(),part=new T.Box3(),view=new T.Matrix4()
 const projected=new T.Vector3(),middle=new T.Vector3()
 let span=1
 camera.updateMatrixWorld()
 function render(){
  if(!width||!height)return
  pivot.updateMatrixWorld(true)
  envelope.makeEmpty()
  pivot.traverse(node=>{
   if(!node.isMesh)return
   if(!node.geometry.boundingBox)node.geometry.computeBoundingBox()
   view.multiplyMatrices(camera.matrixWorldInverse,node.matrixWorld)
   envelope.union(part.copy(node.geometry.boundingBox).applyMatrix4(view))
  })
  envelope.getSize(projected);envelope.getCenter(middle)
  const aspect=width/height
  const h=Math.max(span,projected.y*1.08,projected.x*1.08/aspect)/2,w=h*aspect
  const follow=(centre,extent,half)=>Math.sign(centre)*Math.max(0,Math.abs(centre)+extent/2-.945*half)
  const x=follow(middle.x,projected.x,w),y=follow(middle.y,projected.y,h)
  camera.top=y+h;camera.bottom=y-h;camera.right=x+w;camera.left=x-w
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 return {
  resize(w,h){
   if(!w||!h)return
   width=w;height=h
   renderer.setSize(w,h,false)
   const aspect=w/h
   span=Math.max(size.y+size.z*Math.sin(elevation),Math.hypot(size.x,size.z)/aspect)*1.12
   render()
  },
  turn(delta){pivot.rotation.y+=delta;render()},
  update(v){update(v);render()},
  pick(x,y){
    ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera)
    return ray.intersectObject(pivot,true).length?labels[key]:null
  }
 }
}
