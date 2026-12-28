import {Box3,Vector3} from 'three'

// Each thruster is exported as several sibling nodes. Index them by the
// shared instance number, using the housing to set one offset per unit.
export function assembly(body){
 body.updateWorldMatrix(true,true)
 const shifts=new Map()
 const offsets=[]
 const add=(node,shift)=>offsets.push({node,rest:node.position.clone(),shift})
 for(const housing of body.children){
   const instance=housing.children[0]?.name.match(/^mesh_4_instance_(\d+)$/)
   if(!instance)continue
   const p=body.worldToLocal(new Box3().setFromObject(housing).getCenter(new Vector3()))
   const vertical=Math.abs(p.x)<.2
   shifts.set(Number(instance[1]),new Vector3(Math.sign(p.x)*(vertical?.06:.12),vertical?.11:-.075,Math.sign(p.z)*(vertical?.04:.08)))
 }
 for(const node of body.children){
   const part=node.children[0]?.name.match(/^mesh_(\d+)_instance_(\d+)$/)
   const id=Number(part?.[1])
   if((id>=4&&id<=8)||node.userData.rotor!==undefined){
     const shift=shifts.get(node.userData.rotor??Number(part[2]))
     if(shift)add(node,shift)
   }else if(node.children[0]?.name==='mesh_13'){
     for(const panel of node.children){
       const distance=panel.material.name==='white'?new Vector3(0,0,.115):new Vector3(0,panel.material.name==='glass'?.152:.098,0)
       // Panels share a transformed parent, so express the hull offset in its frame.
       const local=node.worldToLocal(body.localToWorld(distance))
       add(panel,local.sub(node.worldToLocal(body.localToWorld(new Vector3()))))
     }
   }else if(id>=14&&id<=16)add(node,new Vector3(0,0,.115))
   else if(id===3)add(node,new Vector3(0,.046,0))
   else if(id===17)add(node,new Vector3(0,-.068,0))
 }
 return amount=>{
   for(const {node,rest,shift} of offsets)node.position.copy(rest).addScaledVector(shift,amount)
 }
}
