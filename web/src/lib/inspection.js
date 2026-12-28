// A small motion lattice for the web sandbox. Coordinates are rear axle cm,
// with yaw counterclockwise from east. This is independent of the ROS runner.
export const directions=[[1,0],[0,1],[-1,0],[0,-1]]
export const initial=[[45,65,0],[65,155,3],[125,165,3],[165,75,2],[115,35,1],[25,125,0],[165,135,2],[95,95,3]]
const cell=5, side=41
const encode=(x,y,d)=>4*(y/cell*side+x/cell)+d
const decode=n=>[(n>>2)%side*cell,Math.floor((n>>2)/side)*cell,n%4]
const yaw=d=>d*Math.PI/2

export function solve(blocks){
 // Oriented rectangle vs axis-aligned blocks, using the repo's axle offsets.
 function clear(x,y,a){
   const c=Math.cos(a),s=Math.sin(a),u=Math.abs(c),v=Math.abs(s)
   const cx=x+8.4*c,cy=y+8.4*s,h=13.5,w=11.5
   const rx=h*u+w*v,ry=h*v+w*u
   if(cx<rx||cy<ry||cx>200-rx||cy>200-ry)return false
   return blocks.every(([bx,by])=>{
     const dx=bx-cx,dy=by-cy
     return Math.abs(dx)>rx+5||Math.abs(dy)>ry+5||
       Math.abs(c*dx+s*dy)>h+5*(u+v)||Math.abs(s*dx-c*dy)>w+5*(u+v)
   })
 }
 // Precompute and reuse sampled straight and quarter-circle manoeuvres.
 const actions=d=>[-1,1].flatMap(gear=>[0,1,-1].map(steer=>{
   const turn=gear*steer, radius=steer>0?25:35, a=yaw(d)
   const length=steer?radius*Math.PI/2:cell
   const points=Array.from({length:Math.ceil(length/2)},(_,i)=>{
     const t=(i+1)/Math.ceil(length/2),b=a+turn*t*Math.PI/2
     return steer?[steer*radius*(Math.sin(b)-Math.sin(a)),steer*radius*(Math.cos(a)-Math.cos(b)),b]:
       [gear*t*cell*Math.cos(a),gear*t*cell*Math.sin(a),a]
   })
   return {points,direction:(d+turn+4)%4,cost:length*(gear<0?1.16:1)}
 }))
 const primitives=directions.map((_,d)=>actions(d))
 const edges=[]
 function neighbours(id){
   if(edges[id])return edges[id]
   const [x,y,d]=decode(id)
   return edges[id]=primitives[d].flatMap(({points,direction,cost})=>{
     const [dx,dy]=points.at(-1)
     const xx=Math.round(x+dx),yy=Math.round(y+dy)
     if(xx<0||yy<0||xx>200||yy>200||!points.every(([i,j,a])=>clear(x+i,y+j,a)))return []
     return [{to:encode(xx,yy,direction),cost,points}]
   })
 }
 const targets=blocks.map(([x,y,d])=>{
   const [dx,dy]=directions[d]
   if(x+30*dx<0||x+30*dx>200||y+30*dy<0||y+30*dy>200)return -1
   return encode(x+30*dx,y+30*dy,(d+1)%4)
 })
 const start=encode(20,20,0)
 function paths(origin){
   const dist=new Float64Array(side*side*4).fill(Infinity),prev=[]
   const queue=[]
   function push(to,cost){
     let i=queue.length
     while(i>0&&queue[(i-1)>>1].cost>cost){queue[i]=queue[(i-1)>>1];i=(i-1)>>1}
     queue[i]={to,cost}
   }
   dist[origin]=0
   push(origin,0)
   while(queue.length){
     const {to:id,cost}=queue[0],last=queue.pop()
     if(queue.length){
       let i=0
       while(2*i+1<queue.length){
         let j=2*i+1
         if(queue[j+1]?.cost<queue[j].cost)j++
         if(queue[j].cost>=last.cost)break
         queue[i]=queue[j];i=j
       }
       queue[i]=last
     }
     if(cost>dist[id])continue
     for(const edge of neighbours(id)){
       const next=cost+edge.cost
       if(next>=dist[edge.to])continue
       dist[edge.to]=next
       prev[edge.to]={from:id,points:edge.points}
       push(edge.to,next)
     }
   }
   return targets.map(id=>{
     if(!Number.isFinite(dist[id]))return null
     const parts=[],cost=dist[id]
     while(id!==origin){
       const {from,points}=prev[id],[x,y]=decode(from)
       parts.push(points.map(([i,j,a])=>[x+i,y+j,a]))
       id=from
     }
     return {cost,points:parts.reverse().flat()}
   })
 }
 const network=[paths(start)]
 targets.forEach((id,i)=>network.push(network[0][i]?paths(id):[]))
 let best=[],score=Infinity
 function visit(row,order,cost){
   if(order.length>best.length||order.length===best.length&&cost<score){best=order;score=cost}
   network[row].forEach((leg,i)=>{
     if(leg&&!order.includes(i))visit(i+1,[...order,i],cost+leg.cost)
   })
 }
 visit(0,[],0)
 const path=[[20,20,0]],stops=[]
 let row=0
 for(const i of best){
   path.push(...network[row][i].points)
   stops.push({i,at:path.length-1})
   for(let j=0;j<26;j++)path.push(path.at(-1))
   row=i+1
 }
 return {path,stops}
}
