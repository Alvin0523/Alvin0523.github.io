<script>
 import {onMount} from 'svelte'
 import {url} from '../lib/url'
 let routes=$state.raw(),failed=$state(false)
 let first=$state('LEFT'),second=$state('RIGHT'),gap=$state(100),width=$state(60),distance=$state(100)
 let frame=$state(0),playing=$state(false)
 let last=$derived(50+gap)
 let track=$derived.by(()=>{
   const leg=routes?.[[first,second,gap,width].join('/')]
   if(!leg)return null
   const [x,y]=leg.at(-1),side=leg[0][1],home=35-distance
   function sample(n,fn){return Array.from({length:n},(_,i)=>fn((i+1)/n))}
   const smooth=t=>t*t*(3-2*t)
   const out=[[home,0],...sample(Math.ceil(-home/2),t=>[home*(1-t),side*smooth(t)])]
   const arc=sample(80,t=>[x+Math.abs(y)*Math.sin(Math.PI*t),y*Math.cos(Math.PI*t)])
   const back=sample(Math.ceil((x-home)/2),t=>{
     const pos=x-(x-home)*t
     return [pos,-y*smooth(Math.max(0,Math.min(1,(pos-home)/(-home))))]
   })
   const path=[...out,...leg.slice(1),...arc,...back]
   return {home,path,leg,ends:[out.length-1,out.length+leg.length-2,out.length+leg.length-2+arc.length,path.length-1]}
 })
 function reset(){playing=false;frame=0}
 $effect(()=>{
   if(!playing)return
   const timer=setInterval(()=>{if(frame<track.path.length-1)frame++;else playing=false},25)
   return ()=>clearInterval(timer)
 })
 onMount(()=>{fetch(url('/lab/task2.json')).then(r=>r.json()).then(data=>routes=data).catch(()=>failed=true)})
</script>
{#if track}
 <div class="split">
  <div>
   <svg viewBox="-145 -106 404 212" role="img" aria-label="Course from carpark around both obstacles and back home">
    <defs><pattern id="lane" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#dfebf6"/></pattern></defs>
    <rect width="404" height="212" x="-145" y="-106" fill="url(#lane)"/>
    <g transform="scale(1 -1)">
     <path d={'M'+(track.home+16)+' 17h-34v-34h34'} fill="#d5f3ea" stroke="#00876e" stroke-width="3"/>
     <rect x="35" y="-5" width="10" height="10" rx="1"/>
     <rect x={last-5} y={-width/2} width="10" height={width} rx="1"/>
     <polyline points={track.path.join(' ')} fill="none" stroke="#6483ba" stroke-dasharray="4 3" stroke-width="1.6"/>
     <polyline points={track.leg.join(' ')} fill="none" stroke="#2456ea" stroke-width="2"/>
     <polyline points={track.path.slice(0,frame+1).join(' ')} fill="none" stroke="#00876e" stroke-width="2.5"/>
     {#each track.ends as idx,i}
      {@const [x,y]=track.path[idx]}
      <circle cx={x} cy={y} r="3" fill="#265acb"/>
      <text x={x} y={-y+(y>0?-10:17)} transform="scale(1 -1)" text-anchor="middle" font-size="10">{i===3?'Home':'CP'+(i+1)}</text>
     {/each}
     <circle cx={track.path[frame][0]} cy={track.path[frame][1]} r="6" fill="#ec641f" stroke="white" stroke-width="2"/>
    </g>
    <text x="22" y="6" font-size="19">{first==='LEFT'?'↑':'↓'}</text>
    <text x={last-18} y="6" font-size="19">{second==='LEFT'?'↑':'↓'}</text>
   </svg>
   <div class="controls">
    <button class="primary" onclick={()=>{if(frame===track.path.length-1)frame=0;playing=!playing}}>{playing?'Pause':'Run course'}</button>
    <input aria-label="Race progress" type="range" min="0" max={track.path.length-1} bind:value={frame} oninput={()=>playing=false}/>
   </div>
   <p>{['Leave the carpark','Follow the route table','Round the bar','Return to the carpark','Parked'][track.ends.filter(end=>frame>=end).length]}</p>
  </div>
  <div>
   <div class="metric">8 s · Rank 1</div>
   <p>Competition result. Try different arrow readings and distances to see how the route changes.</p>
   {#each ['Block arrow','Bar arrow'] as label,i}
    <div class="controls" role="group" aria-label={label}><strong>{label}</strong>
     {#each ['LEFT','RIGHT'] as side}
      <button aria-pressed={(i?second:first)===side} onclick={()=>{reset();if(i)second=side;else first=side}}>{side==='LEFT'?'Left':'Right'}</button>
     {/each}
    </div>
   {/each}
   <label>Start to block<select bind:value={distance} onchange={reset}>{#each [100,125,150] as n}<option value={n}>{n} cm</option>{/each}</select></label>
   <label>Gap<select bind:value={gap} onchange={reset}>{#each [75,100,125] as n}<option value={n}>{n} cm</option>{/each}</select></label>
   <label>Bar width<select bind:value={width} onchange={reset}>{#each [40,60,80] as n}<option value={n}>{n} cm</option>{/each}</select></label>
  </div>
 </div>
 <p>The blue segment between CP1 and CP2 is one of 36 samples from our 7,220-route table. Dashed sections reconstruct the other legs. The orange dot shows progress at illustrative speed.</p>
{:else}<p>{failed?'Route table unavailable.':'Loading routes…'}</p>{/if}
<style>
 svg{width:100%;background:#f4f7fc;fill:#183252;border-radius:12px}
 .controls,label{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;margin:10px 0}
 strong{min-width:90px}
 input{flex:1}
 select{margin-left:auto;padding:6px;border-radius:6px;background:var(--paper);color:inherit}
</style>
