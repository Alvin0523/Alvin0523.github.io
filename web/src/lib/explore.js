// Approximate comp.world on a 12.5 cm grid, x right and y down.
// Ray visibility and grid motion replace SLAM and Nav2 for this small example.
export const W=43,H=35,N=W*H
const walls=new Set()
function wall(x,y,w,h){
 for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)walls.add(j*W+i)
}
wall(0,0,W,1);wall(0,H-1,W,1);wall(0,0,1,H);wall(W-1,0,1,H)
wall(10,0,1,18);wall(10,9,15,1);wall(32,9,1,26);wall(0,24,23,1);wall(22,17,1,8)
export const x=i=>i%W,y=i=>Math.floor(i/W)
const near=i=>[i-W,i+W,i-1,i+1].filter(j=>j>=0&&j<N&&Math.abs(x(i)-x(j))<=1)
function observe(grid,pos){
 for(let r=0;r<180;r++){
   const a=r*Math.PI/90
   for(let t=0;t<12;t+=.38){
     const u=Math.round(x(pos)+t*Math.cos(a)),v=Math.round(y(pos)+t*Math.sin(a))
     if(u<0||u>=W||v<0||v>=H)break
     const i=v*W+u
     grid[i]=walls.has(i)?2:1
     if(grid[i]===2)break
   }
 }
}
const distance=(a,b)=>Math.hypot(x(a)-x(b),y(a)-y(b))
function choose(grid,pos,heading,cone,min){
 const open=i=>grid[i]===1&&near(i).every(j=>grid[j]!==2)
 const queue=[pos],prev=new Map([[pos,null]]),dist=new Map([[pos,0]])
 for(const i of queue)for(const j of near(i))if(!dist.has(j)&&open(j)){
    queue.push(j);prev.set(j,i);dist.set(j,dist.get(i)+1)
 }
 const edge=new Set(queue.filter(i=>near(i).some(j=>!grid[j])))
 const choices=[]
 for(const i of edge){
   const group=[i];edge.delete(i)
   for(const j of group)for(const k of [...near(j),j-W-1,j-W+1,j+W-1,j+W+1]){
     if(edge.delete(k))group.push(k)
   }
   const width=Math.max(...group.map(k=>distance(k,i)))+1
   if(width<min||group.length<3)continue
   const cx=group.reduce((s,k)=>s+x(k),0)/group.length,cy=group.reduce((s,k)=>s+y(k),0)/group.length
   const center=k=>Math.hypot(x(k)-cx,y(k)-cy)
   const goal=group.sort((a,b)=>center(a)-center(b))[0]
   const angle=Math.atan2(y(goal)-y(pos),x(goal)-x(pos))
   const ahead=Math.cos(angle-heading)>=Math.cos(cone*Math.PI/180)-1e-9
   choices.push({goal,ahead,steps:dist.get(goal),group})
 }
 choices.sort((a,b)=>Number(b.ahead)-Number(a.ahead)||a.steps-b.steps)
 const route=[]
 if(choices.length)for(let i=choices[0].goal;i!==pos;i=prev.get(i))route.unshift(i)
 return {choices,route}
}
export function simulate(cone,min){
 const grid=new Uint8Array(N),frames=[]
 let pos=29*W+7,heading=0,path=[pos]
 observe(grid,pos)
 for(let k=0;k<100;k++){
   const {choices,route}=choose(grid,pos,heading,cone,min)
   frames.push({pos,heading,path:[...path],grid:grid.slice(),choices,route,coverage:Math.round(100*grid.filter(v=>v===1).length/(N-walls.size))})
   if(!route.length)break
   for(const next of route){
     heading=Math.atan2(y(next)-y(pos),x(next)-x(pos))
     pos=next;path.push(next);observe(grid,pos)
     if(!near(route.at(-1)).some(j=>!grid[j]))break
   }
 }
 return frames
}
