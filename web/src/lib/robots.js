import {festival} from './festival.js'
import {tabletop,wristCamera} from './hardware.js'
import {Box3, Group, Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

export const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

// Blender maps ROS Z to glTF Y. Each link has a fixed joint parent
// containing the URDF origin, so these poses only change the local DOF.
export async function robot(id, src, mode, frames) {
  const {scene} = await loader.loadAsync(src)
  const link = name => scene.getObjectByName(name)
  const pivot = new Group()
  const root = new Group()
  root.add(pivot)
  pivot.add(scene)
  if (id === 1) {
    link('link2').rotation.y = 1.1
    link('link3').rotation.y = -1.15
    link('link5').rotation.y = .88
  }
  const move=mode==='festival'?festival(scene,link,frames):null
  function pose(value) {
    if(move)return move(value)
    if(Array.isArray(value)){
      value.slice(0,6).forEach((v,i)=>link('link'+(i+1)).rotation.y=v*Math.PI/180)
      value=value[6]
    }
    if (id === 0) pivot.rotation.y = value * Math.PI / 180
    if (id === 1) {
      // Opposing local frames, 35 mm travel per finger.
      link('link7').position.y = link('link8').position.y = value / 2000
    }
    if (id === 2) {
      // One servo and tie rod, measured stops from mdp_robot.urdf.xacro.
      const steering = Math.max(-32.5, Math.min(43,value)) * Math.PI / 180
      link('left_link').rotation.y = link('right_link').rotation.y = steering
    }
  }
  if(mode==='joints'){
    tabletop(scene)
    wristCamera(scene,(await loader.loadAsync(src.replace('piper.glb','realsense.glb'))).scene)
  }
  pose(move ? {progress:0,gesture:0} : id===1 ? 40 : 0)
  const bounds = new Box3().setFromObject(scene,true)
  scene.position.sub(bounds.getCenter(new Vector3()))
  const size = bounds.getSize(new Vector3())
  root.scale.setScalar([3.55,2.92,3.38][id] / Math.max(size.x,size.y,size.z))
  if(mode==='joints'){
    scene.position.set(-.19,-.22,0)
    root.scale.setScalar(3.48)
  }
  return {root,pose,scene}
}
