import {Mesh,SphereGeometry,MeshStandardMaterial,Vector3,CylinderGeometry} from 'three'
import {plate,tabletop} from './hardware.js'

// Slot coordinates and transfer order come from the event configuration.
// The tool offset, support geometry and interpolated paths are illustrative.
export function festival(scene,link,{slots,moves}){
  tabletop(scene)
  const tray=[.311,.125,-.025]
  plate(scene,[.20,.124,.20],[.311,.062,-.025],0x414953)
  plate(scene,[.207,.012,.207],tray,0x939ba8)
  const socket=new CylinderGeometry(.021,.021,.002,40)
  const rubber=new MeshStandardMaterial({color:0x20242d})
  for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
    const recess=new Mesh(socket,rubber)
    recess.position.set(.311+.065*row,.131,-.025+.065*col)
    scene.add(recess)
  }
  const initial=[moves[0][0],moves[1][0],moves[3][0]]
  const balls=initial.map((_,i)=>{
    const mesh=new Mesh(new SphereGeometry(.017,32,20),new MeshStandardMaterial({color:i?0x171a22:0xfaf9f0}))
    scene.add(mesh)
    return mesh
  })
  const tip=new Vector3()
  return ({progress,gesture})=>{
    const step=Math.min(moves.length-1,Math.floor(progress*moves.length/100))
    const time=(progress*moves.length/100-step)*8
    const [src,dst]=moves[step]
    const from=slots[src],to=slots[dst]
    const frames=[from.hover,from.low,from.low,from.hover,to.hover,to.low,to.low,to.hover,slots[moves[(step+1)%moves.length][0]].hover]
    const width=[30,30,18,18,18,18,30,30,30]
    const k=Math.min(7,Math.floor(time))
    const f=(1-Math.cos(Math.PI*(time-k)))/2
    frames[k].forEach((q,i)=>link('link'+(i+1)).rotation.y=q+(frames[k+1][i]-q)*f)
    if(gesture){
      const phase=gesture/65*Math.PI
      link('link2').rotation.y-=.42*Math.sin(phase)
      link('link4').rotation.y+=.8*Math.sin(phase)*Math.sin(phase*4)
    }
    link('link7').position.y=link('link8').position.y=(width[k]*(1-f)+width[k+1]*f)/2000
    const at=[...initial]
    for(let m=0;m<step;m++)at[at.indexOf(moves[m][0])]=moves[m][1]
    balls.forEach((ball,i)=>{
      const carried=at[i]===src
      const slot=carried&&time>=5?to:slots[at[i]]
      if(carried&&time>2&&time<5){
        scene.worldToLocal(link('link6').localToWorld(tip.set(0,.2,0)))
        ball.position.copy(tip)
      }else ball.position.set(slot.x,slot.z,-slot.y)
    })
  }
}
