import {Group,Quaternion,Vector3} from 'three'

// Kraken_final.fbx was exported with each part's origin offset from the shaft.
// Mesh 8 is the circular end cap. Its local Z axis also runs through rotor 9.
export function krakenMotion(model){
  const body=model.scene
  body.updateWorldMatrix(true,true)
  const inverseBody=body.getWorldQuaternion(new Quaternion()).invert()
  const rotors=[]
  for(let i=0;i<8;i++){
    const cap=body.getObjectByName('mesh_8_instance_'+i)
    const blade=body.getObjectByName('mesh_9_instance_'+i)
    if(!cap||!blade)continue
    cap.geometry.computeBoundingBox()
    const pivot=new Group()
    pivot.userData.rotor=i
    body.add(pivot)
    pivot.position.copy(body.worldToLocal(cap.localToWorld(cap.geometry.boundingBox.getCenter(new Vector3()))))
    cap.getWorldQuaternion(pivot.quaternion).premultiply(inverseBody)
    pivot.attach(blade)
    rotors.push({pivot,rest:pivot.quaternion.clone()})
  }
  return (t,amount=0)=>{
    model.pose(15*Math.sin(.87*t)*amount)
    for(const {pivot,rest} of rotors){
      pivot.quaternion.copy(rest)
      pivot.rotateZ(8*t+.8*Math.sin(t))
    }
  }
}

// A short reversible S bend, with the rear axle following z = -k x³ / 6.
// Both steering knuckles follow the same command on this linked chassis.
export function carMotion(model){
  const wheelbase=.143, radius=.033, halfTrack=.081
  const wheels=['lb','rb','lf','rf'].map(name=>model.root.getObjectByName(name+'_link'))
  const axle=model.scene
  const origin=axle.position.clone()
  return (t,amount=0)=>{
    const x=.073*Math.sin(1.24*t)*amount
    const slope=25*x*x
    const heading=Math.atan(slope)
    const curvature=50*x/Math.pow(1+slope*slope,1.5)
    const steer=Math.atan(wheelbase*curvature)
    model.pose(steer*180/Math.PI)
    axle.rotation.y=heading
    axle.position.set(origin.x+x,origin.y,origin.z-x*slope/3)
    const distance=x*(1+slope*slope/10)
    wheels.forEach((wheel,i)=>{
      const travel=distance+(i%2?1:-1)*halfTrack*heading
      // Front wheels are visual followers of the fixed LF/RF mounts.
      wheel.rotation.z=-(i<2?travel:travel*(1+steer*steer/6))/radius
    })
    return x
  }
}

export function scoutMotion(arm){
  const joints=Array.from({length:8},(_,i)=>arm.getObjectByName('link'+(i+1)))
  return (t,amount=0)=>{
    const phase=t*Math.PI/3.4
    const turn=Math.cos(phase)
    const lower=Math.pow(turn,6)*amount
    const grip=.5+.5*Math.tanh(5*Math.sin(phase))
    joints[0].rotation.y=.38*turn*amount
    joints[1].rotation.y=1.05+.29*lower
    joints[2].rotation.y=-1.12+.32*lower
    joints[3].rotation.y=.06*lower
    joints[4].rotation.y=.88-.13*lower
    joints[5].rotation.y=-.25*turn*amount
    joints[6].position.y=joints[7].position.y=.026-.017*grip*amount
  }
}

// Same follower calibration as the joint replay on the VLASH project page.
export function piperMotion(model,frames){
  const samples=frames.slice(240,781).map(([a,b,c,d,e,f,g])=>
    [a*1.5,(b+100)*.9,(c-100)*.85,d,e*.65,15+f*1.15,g*.68])
  const pose=samples[0].slice()
  return t=>{
    const frame=(t*30+66)%samples.length
    const i=Math.floor(frame), a=samples[i], b=samples[(i+1)%samples.length]
    for(let j=0;j<pose.length;j++)pose[j]=a[j]+(b[j]-a[j])*(frame-i)
    model.pose(pose)
  }
}
