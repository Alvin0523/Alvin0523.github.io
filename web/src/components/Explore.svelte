<script>
 import {W,H,x,y,simulate} from '../lib/explore.js'
 let cone=$state(45),width=$state(4),index=$state(0),playing=$state(false)
 let frames=$derived(simulate(cone,width)),f=$derived(frames[index]??frames[0])
 const coords=i=>[x(i)+.5,y(i)+.5].join(',')
 function reset(){playing=false;index=0}
 $effect(()=>{
   if(!playing)return
   const timer=setInterval(()=>{if(index>=frames.length-1)playing=false;else index++},210)
   return ()=>clearInterval(timer)
 })
</script>
<div class="split">
 <div>
  <svg viewBox={'0 0 '+W+' '+H} role="img" aria-label="Simulated LiDAR map with frontier candidates and a selected waypoint">
   {#each [1,2] as value}
    <path fill={value===1?'#f8fafc':'#172942'} d={Array.from(f.grid,(v,i)=>v===value?'M'+x(i)+' '+y(i)+'h1v1h-1Z':'').join('')} shape-rendering="crispEdges"/>
   {/each}
   <polyline points={f.path.map(coords).join(' ')} stroke="#2455dc" stroke-width=".34" fill="none"/>
   <polyline points={[f.pos,...f.route].map(coords).join(' ')} stroke="#243d63" stroke-width=".25" stroke-dasharray=".5 .45" fill="none"/>
   {#each f.choices as c,i}
    {#each c.group as k}<rect x={x(k)} y={y(k)} width="1" height="1" fill="#13b188"/>{/each}
    <circle cx={x(c.goal)+.5} cy={y(c.goal)+.5} r=".89" fill={i?'#0fa776':'#ffcc32'} stroke="#17314c" stroke-width=".18"/>
   {/each}
   <g transform={'translate('+coords(f.pos)+') rotate('+f.heading*180/Math.PI+')'}>
    {#if cone<180}
     <path d={'M0 0L'+8*Math.cos(cone*Math.PI/180)+' '+(-8*Math.sin(cone*Math.PI/180))+'A8 8 0 0 1 '+8*Math.cos(cone*Math.PI/180)+' '+8*Math.sin(cone*Math.PI/180)+'Z'} fill="#2664eb33"/>
    {/if}
    <circle r="1.35" fill="#204fd5" stroke="white" stroke-width=".2"/>
    <path d="M-.55 -.7L.8 0L-.55 .7Z" fill="white"/>
   </g>
  </svg>
  <div class="controls">
   <button class="primary" onclick={()=>{if(index===frames.length-1)index=0;playing=!playing}}>{playing?'Pause':'Explore'}</button>
   <button onclick={reset}>Reset</button>
   <input aria-label="Map progress" type="range" min="0" max={frames.length-1} bind:value={index} oninput={()=>playing=false}/>
  </div>
 </div>
 <div>
  <div class="metric">{f.coverage}% mapped</div>
  <p>Grey space is unknown. Green cells border it. The Waffle favours reachable openings ahead, then ranks them by grid path distance. Yellow marks the selected goal.</p>
  <label>Heading preference<select bind:value={cone} onchange={reset}>{#each [30,45,90,180] as v}<option value={v}>{v===180?'All directions':'±'+v+'°'}</option>{/each}</select></label>
  <label>Minimum opening<select bind:value={width} onchange={reset}>{#each [3,4,5] as v}<option value={v}>{v*12.5} cm</option>{/each}</select></label>
  <p>{f.choices.length?f.choices.length+(f.choices.length===1?' candidate · ':' candidates · ')+(f.choices[0].ahead?'heading preference':'nearest reachable fallback'):'No eligible frontier remains.'} Travelled {((f.path.length-1)*.125).toFixed(2)} m.</p>
 </div>
</div>
<p>Grid simulation based on the competition arena. Simulated rays reveal the map. The physical Waffle used LiDAR, SLAM Toolbox and Nav2. Distances and coverage describe this simulation.</p>
<style>
 svg{width:100%;background:#b7c3d3;border-radius:12px}
 .controls{margin-top:14px}
 input{flex:1}
 label{font-size:14px;display:flex;justify-content:space-between;align-items:center;margin:14px 0;gap:8px}
 select{font-weight:600;background:var(--paper);padding:5px;border:1px solid var(--line);border-radius:8px}
</style>
