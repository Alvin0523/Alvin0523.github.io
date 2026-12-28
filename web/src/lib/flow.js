import {ribbon,smooth,clamp} from './trajectory.js'

const tau=2*Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const palette=['#f73422','#fc4d19','#ff7d12','#ffb20b','#45bf83','#00a69c','#0877d3','#3848e8','#8054db','#d7328a','#fc3630']
const colors=Array.from({length:160},(_,i)=>{
 const p=i/160*(palette.length-1),a=Math.floor(p)
 return 'rgb('+[1,3,5].map(j=>{
   const channel=k=>parseInt(palette[k].slice(j,j+2),16)
   return Math.round(mix(channel(a),channel(a+1),p-a))
 }).join(',')+')'
})

// Sample a transparent render in a small buffer. Read WebGL only when a
// chapter starts to move, so the outgoing points match the visitor's pose.
function silhouette(source,buffer,cols,rows){
 const ratio=source.width/source.height
 if(!ratio)return
 const w=buffer.width=Math.round(230*ratio),h=buffer.height=230
 const ctx=buffer.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(source,0,0,w,h)
 const image=ctx.getImageData(0,0,w,h).data
 const occupied=[]
 for(let offset=3;offset<image.length;offset+=4){
   if(image[offset]>156)occupied.push((offset-3)/4)
 }
 if(!occupied.length)return
 // Sample narrow vertical strips from left to right. Neighbours on the
 // ribbon land together on the robot, keeping the moving surface legible.
 const count=cols*rows,points=new Float32Array(count*2)
 const pixels=new Uint32Array(count)
 for(let i=0;i<count;i++){
   const pixel=occupied[Math.floor((i+.5)/count*occupied.length)]
   pixels[i]=(pixel%w)*h+Math.floor(pixel/w)
 }
 pixels.sort()
 for(let i=0;i<count;i+=rows*4){
   pixels.subarray(i,i+rows*4).sort((a,b)=>a%h-b%h)
 }
 for(let i=0;i<count;i++){
   const strip=Math.floor(i/(rows*4))
   const pixel=pixels[strip*rows*4+(i%rows)*4+Math.floor(i/rows)%4]
   points[i*2]=(Math.floor(pixel/h)+.5)/w-.5
   points[i*2+1]=(pixel%h+.5)/h-.5
 }
 return {points,ratio}
}

export function createFlow(story,stops){
 const canvas=story.querySelector('#signals'),ctx=canvas.getContext('2d')
 const scene=story.querySelector('.scene')
 const buffer=document.createElement('canvas')
 const fallback=new Map(),live=new Map()
 const cols=320,rows=19,particles=ribbon(cols,rows)
 let width,height,scale,box,position=0,time=0,x=0,y=0,tx=0,ty=0
 let frame=0,last=0,playing=false,ink='#191c20'
 let lastSeek=-100

 function usePoster(i){
   if(!stops[i]?.poster||fallback.has(i))return
   const img=new Image()
   fallback.set(i,null)
   img.onload=()=>{
     fallback.set(i,silhouette(img,buffer,cols,rows))
     paint()
   }
   img.src=stops[i].poster
 }
 function resize(){
   width=story.clientWidth;height=story.clientHeight
   const ratio=Math.min(1.8,devicePixelRatio)
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
   ctx.setTransform(ratio,0,0,ratio,0,0)
   const r=scene.getBoundingClientRect(),s=story.getBoundingClientRect()
   box={x:r.x-s.x+r.width/2,y:r.y-s.y+r.height/2,w:r.width,h:r.height}
   scale=Math.min(width*(width<=620?.19:.158),height*.176,222)
   live.clear()
   paint()
 }
 function capture(i,source){
   if(!i||live.has(i))return
   const cloud=silhouette(source,buffer,cols,rows)
   if(cloud)live.set(i,cloud)
   paint()
 }
 function paint(){
   if(!width)return
   ctx.clearRect(0,0,width,height)
   const left=Math.floor(position),t=position-left
   const intro=left===0
   if(!t)return
   const delta=Math.min(t,1-t)
   const alpha=intro?smooth(.12,.46,t)*smooth(.97,.74,t):.64*smooth(.1,.42,delta)
   if(!alpha)return
   const current=left+Math.round(t)
   const sample=live.get(current)||fallback.get(current)
   const cloudW=sample?Math.min(box.w,box.h*sample.ratio):box.w
   const cloudH=sample?cloudW/sample.ratio:box.h
   const departure=smooth(0,.55,t)
   const radius=scale*(1+(intro?.23*departure:.19))
   const span=Math.min(width*.42,height*.73)
   const vertical=Math.min(height*.193,width*.21)
   const bridge=stops[left+1]?.keys[0]
   const cx=width*.5
   const cy=height*(width>740?.47:.46)
   const turn=(t-.5)*4.3
   const rotation=x*.32+turn
   const cos=Math.cos(rotation),sin=Math.sin(rotation)
   const pitch=.14+y*.16+.08*Math.sin(time*.54)+turn*.24
   const cp=Math.cos(pitch),sp=Math.sin(pitch)
   const baseScale=Math.max(.68,Math.min(1.45,scale/153))
   const solid=sample?smooth(.45,.17,delta):0
   const twist=time*.64+position*2.1
   const compress=mix(.765,1,departure)
   const inkLevel=smooth(.39,.16,delta)
   const roll=turn+.22*Math.sin(time*.66)
   let headX,headY
   const head=Math.floor((time*.087%1)*cols)
   for(let j=0;j<cols;j++){
     const f=j/cols
     const hue=f+time*.031+position*.18
     const shade=colors[Math.floor(((1+hue)%1)*colors.length)]
     const phase=twist+f*tau*3
     const strand=Math.sin(phase)
     // Each bridge is a different folded surface, all indexed by the
     // same (column, strand) pair for continuous reverse scrubbing.
     const theta=f*tau
     let u=f*2-1,v=.76*Math.sin(theta+roll),z=.5*Math.cos(theta+roll)
     switch(bridge){
       case 'waffle':{
         const r=.22+.69*f
         u=r*Math.cos(2.65*theta+roll);v=r*1.25*Math.sin(2.65*theta+roll)
         break
       }
       case 'burger':
         v=.63*Math.sin(2*theta+roll);z=Math.cos(2*theta+roll)
         break
       case 'scout':
         u=.87*Math.cos(theta+roll);v=.64*Math.sin(theta+roll)+.38*Math.sin(3*theta+roll)
         break
       case 'piper':
         u=.83*Math.sin(2*theta+roll);v=.95*Math.cos(theta+roll)
         break
       case 'g1':
         u=.79*Math.cos(theta+roll)*Math.sin(2*theta);v=.97*Math.sin(theta+roll)*Math.sin(2*theta)
         break
     }
     ctx.fillStyle=shade
     for(let k=0;k<rows;k++){
       const i=j*rows+k
       const p=particles[i]
       const spread=(intro?.50:.34)*p.side
       const normal=spread*Math.cos(p.phase+twist)
       const a=p.u+p.nx*normal
       const b=p.v+p.ny*normal
       const c=p.z+spread*Math.sin(p.phase+twist)
       const X=a*cos+c*sin,Z=c*cos-a*sin
       const Y=b*cp+Z*sp
       const depth=clamp(.5+Z*.34-b*(intro?.058:.25))
       const delay=(k%5)*.014+Math.abs(.5-f)*.09
       const unit=radius*(1+.08*depth)
       let px=cx+unit*X
       let py=cy-unit*compress*Y
       if(intro){
         // Parallel signal lines leave the board edges and become the fleet.
         const band=(k%8-3.5)/4
         const expand=smooth(.08,.48,t)
         px=cx+span*(u*.56+band*.25+expand*v*.45)
         py=cy+vertical*(band*1.7+spread*.14+expand*z)
       }else if(bridge!=='omninxt'){
         px=cx+span*(u*.96+.16*v*sin+spread*.46*Math.sin(phase))
         py=cy-vertical*(v+z*sin+spread*1.24*Math.cos(phase+.4*p.side))
       }
       let size=baseScale*(1.15+depth*2.2+.28*strand)
       const opacity=alpha*(.41+depth*.58)
       if(sample){
         const bend=smooth(.497-delay*.6,.155-delay*.66,delta)
         const sx=box.x+cloudW*sample.points[2*i]
         const sy=box.y+cloudH*sample.points[2*i+1]
         const arc=Math.sin(bend*Math.PI)*radius*.62
         px=mix(px,sx,bend)+arc*(p.side*.27+strand*.37)
         py=mix(py,sy,bend)+arc*.8*Math.cos(phase+spread)
         size=mix(size,baseScale*2.68,bend)
         if(k%4===0&&inkLevel>.35)ctx.fillStyle=ink
       }
       if(j===head&&k===9){headX=px;headY=py}
       ctx.globalAlpha=opacity
       ctx.fillRect(px-size/2,py-size/2,size,size)
       if(sample&&k%4===0&&inkLevel>.35)ctx.fillStyle=shade
     }
   }
   if(headX!=null&&solid<.92&&bridge==='omninxt'){
     ctx.globalAlpha=alpha*(1-solid)
     ctx.strokeStyle=ink;ctx.lineWidth=1.3;ctx.fillStyle=ink
     ctx.beginPath();ctx.arc(headX,headY,11*baseScale,0,tau);ctx.stroke()
     ctx.beginPath();ctx.arc(headX,headY,4*baseScale,0,tau);ctx.fill()
   }
   ctx.globalAlpha=1
 }
 function tick(now){
   frame=0
   if(!playing||position%1===0)return
   if(now-last>=31){
     const dt=Math.min(.066,(now-last)/1000)
     last=now;time+=dt
     const speed=1-Math.exp(-6*dt)
     x+=(tx-x)*speed;y+=(ty-y)*speed
     if(now-lastSeek>15)paint()
   }
   schedule()
 }
 function schedule(){if(playing&&!frame&&position%1)frame=requestAnimationFrame(tick)}
 story.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return
   tx=e.clientX/width*2-1
   ty=e.clientY/height*2-1
 })
 story.addEventListener('pointerleave',()=>{tx=ty=0})
 new ResizeObserver(resize).observe(story)
 resize()
 return {
   capture,
   play(active,paused){
     playing=active&&!paused
     if(paused)paint()
     schedule()
   },
   seek(value,dark){
     ink=dark?'#fefcf6':'#1c2029'
     position=value
     const i=Math.round(value)
     if(i===value)live.delete(i)
     usePoster(i);usePoster(i+1)
     if(value%1)usePoster(i-1)
     lastSeek=performance.now()
     paint();schedule()
   }
 }
}
