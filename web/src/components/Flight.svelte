<script>
 import {url} from '../lib/url'
 let flight=$state('curved_eight'), data=$state.raw([]), step=$state(399), estimate=$state(7), yaw=$state(30), pitch=$state(25),playing=$state(false),error=$state(false)
 $effect(()=>{
  const controller=new AbortController()
  error=false
  data=[]
  fetch(url('/lab/'+flight+'.json'),{signal:controller.signal}).then(r=>r.json()).then(rows=>data=rows).catch(()=>{if(!controller.signal.aborted)error=true})
  return ()=>controller.abort()
 })
 $effect(()=>{
   if(!playing||!data.length)return
   const timer=setInterval(()=>{if(step>=399)playing=false;else step++},data[399][0]*1000/399)
   return ()=>clearInterval(timer)
 })
 let row=$derived(data[step])
 function project(r,k){
  const a=yaw*Math.PI/180,b=pitch*Math.PI/180
  const circle=flight==='circle'
  const x=r[k]-(circle?.47:0),y=r[k+1]-(circle?.15:.45),z=r[k+2]-(circle?1.2:.6)
  const scale=circle?145:83
  return [240+scale*(y*Math.cos(a)-x*Math.sin(a)),175-scale*(z*Math.cos(b)+(y*Math.sin(a)+x*Math.cos(a))*Math.sin(b))]
 }
 let traces=$derived([1,estimate].map(k=>data.map(r=>project(r,k))))
 let distance=$derived(row?Math.hypot(...[0,1,2].map(i=>row[1+i]-row[estimate+i])):0)
 function drag(e){
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return
  yaw=(yaw+e.movementX+360)%360
  pitch=Math.max(-80,Math.min(80,pitch+e.movementY))
 }
</script>
<div class="split">
 <div>
  <svg viewBox="0 0 480 350" aria-label="Drag to rotate the flight paths" onpointerdown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onpointermove={drag}>
   {#each traces as trace,i}
    <g stroke={i?'#f57525':'#2863ed'} fill="none">
     <polyline points={trace.join(' ')} opacity=".22" stroke-width="2"/>
     <polyline points={trace.slice(0,step+1).join(' ')} stroke-width={i?2.6:4} stroke-dasharray={i?'5 3':'none'}/>
     {#if row}<circle cx={trace[step][0]} cy={trace[step][1]} r="5" fill="white" stroke-width="3"/>{/if}
    </g>
   {/each}
  </svg>
  {#if row}
   <div class="controls"><button class="primary" onclick={()=>{if(step===399)step=0;playing=!playing}}>{playing?'Pause':'Replay'}</button>
   <input aria-label="Flight time" type="range" min="0" max="399" bind:value={step} oninput={()=>playing=false}/>{row[0].toFixed(1)} s</div>
  {/if}
 </div>
 <div>
  <div class="controls"><button aria-pressed={flight==='curved_eight'} onclick={()=>flight='curved_eight'}>Curved eight</button><button aria-pressed={flight==='circle'} onclick={()=>flight='circle'}>Circle</button></div>
  {#if row}<div class="metric">{(distance*100).toFixed(1)} cm</div>{/if}
  <p>{error?'Flight data unavailable.':'Position difference at this instant between motion capture (blue) and the selected estimate (orange).'}</p>
  <div class="controls"><button aria-pressed={estimate===7} onclick={()=>estimate=7}>EKF</button><button aria-pressed={estimate===4} onclick={()=>estimate=4}>Camera EKF</button></div>
  <p>Drag to orbit the 3D tracks or use the angle controls. Recorded ROS positions are interpolated by bag time during the command interval, without frame alignment.</p>
  <div class="controls"><label>Yaw <input type="range" min="0" max="360" bind:value={yaw}/></label><label>Tilt <input type="range" min="-80" max="80" bind:value={pitch}/></label></div>
 </div>
</div>
<style>
 svg{width:100%;background:radial-gradient(#96accc55 1px,transparent 1px) 0 0 / 18px 18px;touch-action:none;cursor:grab}
 input{width:110px}
</style>
