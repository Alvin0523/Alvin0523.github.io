<script>
 import {directions,initial,solve} from '../lib/inspection.js'
 import PlannerWorker from '../lib/inspection.worker.js?worker'
 import {onMount} from 'svelte'
 let blocks=$state.raw(initial),selected=$state(0),view=$state(true),margin=$state(false)
 let solution=$state.raw(),frame=$state(0),playing=$state(false),worker,note=$state('')
 let car=$derived(solution?.path[frame]??[20,20,0])
 let count=$derived(solution?.stops.filter(s=>s.at<=frame).length??0)
 let points=$derived(solution?.path.map(p=>p.slice(0,2)).join(' '))
 function plan(next,index){
   playing=false;solution=null;frame=0;note='';blocks=next;selected=index
   worker?.terminate()
   try{
     worker=new PlannerWorker()
     worker.onmessage=e=>solution=e.data
     worker.onerror=()=>solution=solve(next)
     worker.postMessage(next)
   }catch{solution=solve(next)}
 }
 onMount(()=>{plan(initial,0);return ()=>worker?.terminate()})
 $effect(()=>{
   if(!playing)return
   const timer=setInterval(()=>{
     if(frame<solution.path.length-1)frame++
     else playing=false
   },22)
   return ()=>clearInterval(timer)
 })
 function place(x,y){
   if(x<=45&&y<=35){note='Leave the start area clear.';return}
   if(blocks.some(([a,b],i)=>i!==selected&&x===a&&b===y)){note='That cell is occupied.';return}
   const next=blocks.slice()
   next[selected]=[x,y,blocks[selected]?.[2]??1]
   plan(next,selected)
 }
 function rotate(){
   plan(blocks.map(([x,y,d],i)=>[x,y,i===selected?(d+1)%4:d]),selected)
 }
 const cells=Array.from({length:20},(_,i)=>[5+i*10,5+i*10])
</script>
<div class="split">
 <div>
  <div class="arena">
   <svg viewBox="0 0 200 200" aria-label="Image inspection course, two metres square" role="img">
    <defs><pattern id="cells" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" stroke="#dce4ef" stroke-width=".6" fill="none"/></pattern></defs>
    <rect width="200" height="200" fill="url(#cells)"/>
    <g transform="translate(0 200) scale(1 -1)">
     <rect width="30" height="30" fill="#cceddf"/>
     {#if solution}
      <polyline points={points} fill="none" stroke="#7696db" stroke-width="1.1" stroke-dasharray="2 1"/>
      <polyline points={solution.path.slice(0,frame+1).map(p=>p.slice(0,2)).join(' ')} fill="none" stroke="#164fd4" stroke-width="1.6"/>
     {/if}
     {#each blocks as [x,y,d],i}
      {@const mark=solution?.stops.find(s=>s.i===i)}
      {@const read=mark&&mark.at<=frame}
      <g transform={'translate('+x+' '+y+')'}>
       {#if margin}<circle r="20" fill="#e0862d18" stroke="#e0862d" stroke-width=".4"/>{/if}
       {#if selected===i}<rect x="-7" y="-7" width="14" height="14" rx="2" stroke="#204fd5" stroke-width=".9" fill="none"/>{/if}
       <rect x="-5" y="-5" width="10" height="10" fill={read?'#008569':'#162841'} rx="1"/>
       <text transform="scale(1 -1)" y="2.2" text-anchor="middle" fill="white" font-size="6.5">{i+1}</text>
       <g transform={'rotate('+90*d+')'}>
        <path d="M5 -4V4" stroke="#ff8832" stroke-width="2"/>
        {#if mark}<path d="M8 0H30" stroke="#de7636" stroke-width=".6" stroke-dasharray="1 1"/>
         <circle cx="30" r="2.5" fill={read?'#008569':'#fff'} stroke="#de7636" stroke-width=".85"/>{/if}
       </g>
      </g>
     {/each}
     <g transform={'translate('+car[0]+' '+car[1]+') rotate('+car[2]*180/Math.PI+')'}>
      {#if view}<path d="M0 6L-12 34H12Z" fill="#ff9a3466" stroke="#ea7621" stroke-width=".5"/>{/if}
      <rect x="-3.1" y="-9.5" width="23" height="19" rx="3" fill="#2456d7" stroke="white" stroke-width="1"/>
      <path d="M6 -4L13 0L6 4" fill="none" stroke="white" stroke-width="2"/>
      <rect x="-2" y="7" width="5" height="3" fill="#ffa751"/>
     </g>
    </g>
   </svg>
   <button tabindex="-1" aria-hidden="true" onclick={e=>{
     const box=e.currentTarget.getBoundingClientRect()
     const col=Math.min(19,Math.floor((e.clientX-box.left)/box.width*20))
     const row=Math.min(19,Math.floor((e.clientY-box.top)/box.height*20))
     if(row>=0&&col>=0)place(col*10+5,195-row*10)
   }}></button>
  </div>
  <div class="controls">
   <button class="primary" disabled={!solution?.stops.length} onclick={()=>{if(frame===solution.path.length-1)frame=0;playing=!playing}}>{playing?'Pause':'Run inspection'}</button>
   <input type="range" aria-label="Inspection progress" min="0" max={(solution?.path.length??1)-1} bind:value={frame} oninput={()=>playing=false}/>
  </div>
 </div>
 <div>
  <div class="metric">{count} / {blocks.length} visited</div>
  <p>Point the left camera at each orange face. The circles mark viewing positions 30 cm from the blocks. Green means the car reached a viewing position.</p>
  <div class="controls">
   {#each blocks as _,i}
    <button aria-pressed={selected===i} onclick={()=>{selected=i;note=''}}>{i+1}</button>
   {/each}
   {#if blocks.length<8}<button aria-pressed={selected===blocks.length} onclick={()=>selected=blocks.length}>+ Add</button>{/if}
  </div>
  <p>{blocks[selected]?'Select a number and tap the grid to move it.':'Tap an empty cell to add the block.'}</p>
  <div class="controls">
   <label>X (cm) <select value={blocks[selected]?.[0]??55} onchange={e=>place(+e.currentTarget.value,blocks[selected]?.[1]??55)}>{#each cells as [x]}<option value={x}>{x}</option>{/each}</select></label>
   <label>Y (cm) <select value={blocks[selected]?.[1]??55} onchange={e=>place(blocks[selected]?.[0]??55,+e.currentTarget.value)}>{#each cells as [x]}<option value={x}>{x}</option>{/each}</select></label>
   <button disabled={!blocks[selected]} onclick={rotate}>Rotate ↺</button>
   <button disabled={blocks.length===1||!blocks[selected]} onclick={()=>plan(blocks.filter((_,i)=>i!==selected),0)}>Remove</button>
   <button onclick={()=>plan(initial,0)}>Reset</button>
  </div>
  <div class="controls">
   <label><input type="checkbox" bind:checked={view}/> Camera</label>
   <label><input type="checkbox" bind:checked={margin}/> 20 cm guides</label>
  </div>
  <p role="status">{note||(!solution?'Planning…':'Visit order · '+(solution.stops.map(s=>s.i+1).join(' → ')||'No reachable views'))}</p>
  {#if solution&&solution.stops.length<blocks.length}<p>Unreachable in this model · {blocks.map((_,i)=>i).filter(i=>!solution.stops.some(s=>s.i===i)).map(i=>i+1).join(', ')}</p>{/if}
 </div>
</div>
<p>Browser simulation with straight and quarter-circle moves, reverse gear and a 2 cm safety margin. It minimises travel cost across reachable views. The competition planner scored orders with Reeds–Shepp distances and used Hybrid A* for each leg. Image recognition appears in the real replay.</p>
<style>
 .arena{display:grid;grid-template-columns:repeat(20,1fr);position:relative;aspect-ratio:1;background:#f6f9ff;border:1px solid #bdcbe0;overflow:hidden;border-radius:10px}
 svg{position:absolute;width:100%;height:100%}
 .arena button{position:absolute;inset:0;cursor:crosshair!important;padding:0!important;border:0!important;border-radius:0!important}
 .arena button:hover{background:none!important}
 input[type=range]{flex:1;min-width:70px}
 label{font-size:13px}
 select{background:var(--paper)}
 .controls{margin-top:12px}
</style>
