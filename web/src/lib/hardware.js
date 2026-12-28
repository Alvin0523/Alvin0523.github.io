import {BoxGeometry,InstancedMesh,Mesh,MeshStandardMaterial,Group,Box3,Vector3} from 'three'

export function plate(parent,size,position,color){
  const mesh=new Mesh(new BoxGeometry(...size),new MeshStandardMaterial({color,metalness:.18,roughness:.48}))
  mesh.position.set(...position)
  parent.add(mesh)
  return mesh
}

export function scoutRiser(parts){
  // The deck is 69 mm above the Scout mesh origin. The riser is approximate.
  for(const y of [.076,.234])plate(parts,[.21,.014,.19],[.065,y,0],0x44505c)
  for(const x of [-.02,.15])for(const z of [-.075,.075]){
    plate(parts,[.018,.144,.018],[x,.155,z],0x9da9b6)
  }
}

export function tabletop(scene){
  plate(scene,[.69,.029,.55],[.19,-.0145,0],0xd3ccc0)
  plate(scene,[.62,.027,.49],[.19,-.042,0],0x475161)
  plate(scene,[.15,.006,.158],[0,.003,0],0x333943)
}

export function wristCamera(arm,cam){
  const wrist=arm.getObjectByName('link6')
  const mount=new Group()
  wrist.add(mount)
  // Camera optical axis is +X. The PiPER tool extends along local Y.
  mount.position.set(-.084,.086,0)
  mount.rotation.z=1.31
  mount.add(cam)
  plate(wrist,[.053,.006,.042],[-.056,.051,0],0x252b32)
  plate(wrist,[.007,.019,.034],[-.084,.058,0],0x31343a)
}

export function platform(key,model){
  const root=new Group(),rig=new Group()
  root.add(rig)
  rig.add(model)
  let pose
  if(key==='airbot'){
    // Display-only IK poses in the original MJCF joint frames.
    const joints=Array.from({length:6},(_,i)=>model.getObjectByName('link'+(i+1)))
    const left=model.getObjectByName('left'),right=model.getObjectByName('right')
    const block=plate(rig,[.036,.07,.036],[.37,.035,0],0xd28844)
    pose=t=>{
      const phase=t%7
      const ramp=(a,b)=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,(phase-a)/(b-a)))))/2
      const grip=ramp(1.2,1.65)-ramp(4.8,5.25)
      const carry=ramp(1.65,2.8)-ramp(3.65,4.8)
      const lift=ramp(0,1.2)-carry-ramp(5.25,6.45)
      block.position.y=.035+carry*.097
      const q=[0,-1.4893-.0072*lift,1.661-.3124*lift,-1.5708,1.74-.3171*lift,0]
      joints.forEach((o,i)=>o.rotation.z=q[i])
      left.position.y=-.034+.016*grip
      right.position.y=-left.position.y
    }
  }else{
    const wheels=['left','right'].map(side=>model.getObjectByName('wheel_'+side+'_link'))
    pose=t=>{
      const distance=.027*Math.sin(1.1*t)
      model.position.x=distance
      for(const wheel of wheels)wheel.rotation.z=distance/.033
      return distance
    }
  }
  pose(0)
  const box=new Box3().setFromObject(rig,true)
  rig.position.sub(box.getCenter(new Vector3()))
  return {root,pose}
}

// The manufacturer's meshes are in ROS coordinates, with the base link
// 80 mm above the footprint. Attach the transfer hardware in display axes.
export function trackedPlatform(robot,cam){
  const root=new Group()
  root.add(robot)
  const deck=.08+.097303
  const steel=0x66727e,black=0x242933
  const rail=(size,pos,color)=>plate(root,size,pos,color)
  // Jetson carrier and finned heat sink, Pixhawk, standoffs and camera mount.
  rail([.15,.002,.126],[.01,deck,0],steel)
  for(const x of [-.053,.067])for(const z of [-.046,.046])
    rail([.005,.011,.005],[x,deck+.006,z],0xb38b47)
  rail([.14,.002,.105],[.006,deck+.013,0],black)
  rail([.083,.003,.081],[-.02,deck+.016,0],0x135c45)
  rail([.066,.012,.065],[-.022,deck+.023,0],0x151a20)
  for(let i=0;i<15;i++)rail([.002,.013,.062],[-.052+i*.0043,deck+.035,0],0x242933)
  for(let i=0;i<4;i++)rail([.012,.012,.013],[-.06,deck+.024,-.028+i*.019],steel)
  rail([.037,.018,.054],[.047,deck+.024,0],black)
  rail([.005,.001,.051],[.054,deck+.033,0],0xdf6431)
  for(const z of [-.025,.025])rail([.007,.04,.006],[.078,deck+.017,z],steel)
  cam.position.set(.087,deck+.041,0)
  root.add(cam)
  // The stock STL contains continuous track belts. The outer vertices
  // below define the closed path of the added moving tread pads, in mm.
  const outline=[[-121.09,-1.18],[-121.09,11.32],[-77.26,53.09],[84.61,53.09],
    [97.14,50.6],[107.03,40.02],[109.5,22.17],[100.71,5.55],[64.45,-20.95],
    [-62.45,-20.95],[-107.77,-13.68],[-115.05,-10.79]]
  let length=0
  const edges=outline.map(([x,y],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    const angle=Math.atan2(v-y,u-x),start=length
    length+=Math.hypot(u-x,v-y)
    return {x,y,angle,start,end:length,dx:Math.cos(angle),dy:Math.sin(angle)}
  })
  const count=Math.round(length/8)
  const pads=new InstancedMesh(new BoxGeometry(.005,.0026,.042),new MeshStandardMaterial({color:0x191d24}),count*2)
  const pad=new Group()
  pads.frustumCulled=false
  root.add(pads)
  const motors=Object.values(robot.joints).filter(j=>j.jointType==='continuous')
  return {root,robot,pose(t){
    const mm=32*Math.sin(t*1.12)
    root.position.x=mm/1000
    for(const joint of motors){
      const radius=joint.name.includes('_up_')?24.875:12.25
      joint.setJointValue(joint.axis.y*mm/radius)
    }
    for(let i=0;i<count;i++){
      const offset=(length+i/count*length+mm)%length
      const edge=edges.find(e=>offset<e.end)
      const along=offset-edge.start
      pad.rotation.z=edge.angle
      for(let side=0;side<2;side++){
        pad.position.set(.00046+(edge.x+edge.dx*along)*.001,.08+(edge.y+edge.dy*along)*.001,(side?1:-1)*.07195)
        pad.updateMatrix()
        pads.setMatrixAt(i*2+side,pad.matrix)
      }
    }
    pads.instanceMatrix.needsUpdate=true
  }}
}
