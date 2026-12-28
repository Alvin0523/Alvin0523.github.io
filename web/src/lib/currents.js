// Draw the field once per scroll state. Only the tracer particles need a clock.
export function currents(canvas){
 const layer=document.querySelector('#field')
 const ctx=layer.getContext('2d'),screen=canvas.getContext('2d')
 let w,h,dpr,density,paths=[],clock=0,last=0,running=false,frame=0,ink
 const tau=2*Math.PI
 function paint(position,color,dark,intensity){
   density=intensity
   ink=color
   w=canvas.clientWidth;h=canvas.clientHeight
   dpr=Math.min(1.7,devicePixelRatio)
   if(!w||!h)return
   if(layer.width!==Math.round(w*dpr)||layer.height!==Math.round(h*dpr)){
     layer.width=canvas.width=Math.round(w*dpr)
     layer.height=canvas.height=Math.round(h*dpr)
     screen.scale(dpr,dpr);ctx.scale(dpr,dpr)
   }
   ctx.clearRect(0,0,w,h)
   const mobile=w<=840,cy=h*(mobile?.59:.49),cx=w*(mobile?.51:.735)
   const r=Math.min(w*(mobile?.61:.36),h*(mobile?.26:.57))
   const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.24)
   glow.addColorStop(0,color+(dark?'40':'31'))
   glow.addColorStop(.55,color+(dark?'1c':'18'))
   glow.addColorStop(1,color+'00')
   ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
   ctx.fillStyle=color
   ctx.globalAlpha=.33
   const pitch=mobile?17:22
   for(let x=cx%pitch;x<w;x+=pitch)for(let y=cy%pitch;y<h;y+=pitch){
     const dist=Math.hypot(x-cx,(y-cy)*1.1)/r
     if(dist>1.16)continue
     ctx.globalAlpha=.32*Math.min(1,1.16-dist)
     ctx.fillRect(x,y,1.35,1.35)
   }
   // A family of projected cubic curves winds behind the robot. The width,
   // angle and frequency evolve with the playhead in either scroll direction.
   const start=mobile?-w*.12:w*.19,span=w-start+w*.12
   const gradient=ctx.createLinearGradient(start,0,start+span,0)
   gradient.addColorStop(0,color+'00');gradient.addColorStop(.18,color+'30')
   gradient.addColorStop(.56,color+'bf');gradient.addColorStop(.9,color+'d9')
   gradient.addColorStop(1,color+'30')
   ctx.strokeStyle=gradient
   const travel=position*1.47
   paths=[]
   for(let i=0;i<37;i++){
     const f=i/36-.5,points=[]
     ctx.beginPath()
     for(let j=0;j<=108;j++){
       const t=j/108,x=start+t*span
       const a=t*7.5+travel+f*2.8
       const wave=.23*Math.sin(a)+.09*Math.sin(12*t+f*3.8-travel)+f*(.33+.2*Math.cos(5*t+travel))
       const y=cy+r*((.52-t)*1.26+wave+.19*Math.sin(travel))
       ctx.lineTo(x,y)
       points.push([x,y])
     }
     ctx.globalAlpha=density*(mobile?.5:.66)*(.78+.22*Math.cos(f*6.28))
     ctx.lineWidth=i%9===0?1.3:.78
     ctx.stroke()
     if(i%6===0)paths.push(points)
   }
   ctx.globalAlpha=.59;ctx.strokeStyle=color;ctx.lineWidth=1
   for(const [dx,dy] of [[-.68,-.54],[-.57,.55],[.64,.48],[.53,-.62]]){
     const x=cx+dx*r,y=cy+dy*r
     ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke()
   }
   ctx.globalAlpha=1
   draw()
 }
 function draw(){
   if(!paths.length)return
   screen.clearRect(0,0,w,h)
   screen.fillStyle=ink
   for(let i=0;i<paths.length*3;i++){
     const points=paths[i%paths.length]
     const t=((clock*(.024+i%4*.005)+i*.618)%1)*(points.length-1)
     const n=Math.floor(t),f=t-n
     const [x,y]=points[n],[u,v]=points[n+1]
     screen.globalAlpha=density*Math.min(1,n/30)*.88
     screen.beginPath()
     screen.arc(x+(u-x)*f,y+(v-y)*f,i%3===0?2.5:1.4,0,tau)
     screen.fill()
   }
   screen.globalAlpha=1
 }
 function tick(t){
   if(!running)return
   frame=requestAnimationFrame(tick)
   if(t-last<41)return
   clock+=Math.min(80,t-last)/1000;last=t;draw()
 }
 return {paint,play(active){
   if(active===running)return
   running=active
   if(running)frame=requestAnimationFrame(tick)
   else cancelAnimationFrame(frame)
 }}
}
