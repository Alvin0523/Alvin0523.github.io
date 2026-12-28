<script>
 import {onMount} from 'svelte'
 import {url} from '../lib/url'
 import festivalData from '../../public/lab/festival.json'
 let {festival,externalFrame=0}=$props()
 let model=$state.raw(),Viewer=$state(),error=$state(false),playing=$state(false),progress=$state(0)
 let recording=$state.raw([]),joints=$state([0,63,-66,0,50,0,40])
 let queued=$state(false),gesture=$state(0)
 const labels=['Base','Shoulder','Elbow','Wrist roll','Wrist pitch','Tool roll','Gripper']
 const moves=festivalData.moves.map(pair=>pair.map(id=>(+id[6]-1)*3+(+id[8])))
 let step=$derived(Math.min(7,Math.floor(progress*8/100)))
 let stage=$derived(Math.min(7,Math.floor((progress*8/100-step)*8)))
 let occupied=$derived.by(()=>{
   const slots=[1,2,4]
   for(let i=0;i<step+(stage>=5?1:0);i++)slots[slots.indexOf(moves[i][0])]=moves[i][1]
   return slots
 })
 $effect(()=>{
   if(!recording.length)return
   const [a,b,c,d,e,f,g]=recording[externalFrame]
   joints=[a*1.5,(b+100)*.9,(c-100)*.85,d,e*.65,15+f*1.15,g*.68].map(x=>Math.round(x*10)/10)
 })
 onMount(async()=>{
  try{
   if(!document.createElement('canvas').getContext('webgl2')){error=true;return}
   const {robot}=await import('../lib/robots.js')
   Viewer=(await import('./Viewer.svelte')).default
   model=await robot(1,url('/models/piper.glb'),festival?'festival':'joints',festivalData)
   if(!festival)recording=await fetch(url('/lab/episode33.json')).then(r=>r.json())
  }catch(e){console.error("PiPER viewer unavailable",e);error=true}
 })
 $effect(()=>{
   if(!playing)return
   const timer=setInterval(()=>{
     if(gesture){gesture=gesture>=65?0:gesture+1;return}
     progress=Math.min(100,Math.round((progress+.1)*10)/10)
     if(queued&&progress%12.5===0){queued=false;gesture=1}
     else if(progress===100)playing=false
   },32)
   return ()=>clearInterval(timer)
 })
</script>
<div class="split">
 <div class="arm">
  {#if model}
   <Viewer id={1} {model} angle={festival?{progress,gesture}:[...joints]}/>
  {:else if error}
   <img src={url('/scene/arms.webp')} alt="PiPER and AIRBOT on the tabletop"/>
   <p>3D arm controls require WebGL 2.</p>
  {:else}<p>Loading PiPER…</p>{/if}
 </div>
 <div>
  {#if festival}
   <div class="grid-tray" aria-label="Ball tray">
    {#each Array(9) as _,i}<div class:active={moves[step].includes(i+1)}>
     {#if occupied.includes(i+1)}<i class:white={occupied[0]===i+1}></i>{:else}{i+1}{/if}
    </div>{/each}
   </div>
   <strong>{gesture?'Greeting visitor':progress===100?'Tray restored':'Transfer '+(step+1)+' of 8 · '+moves[step].join(' → ')}</strong>
   <p>{gesture?'The arm pauses for a gesture, then resumes.':queued?'Visitor detected. Finishing this transfer before greeting.':progress===100?'All balls are back in their original slots.':['Approach','Grasp','Lift','Transfer','Lower','Release','Retract','Next slot'][stage]}</p>
   <div class="controls">
    <button class="primary" onclick={()=>{if(progress===100&&!gesture)progress=0;playing=!playing}}>{playing?'Pause':'Play sequence'}</button>
    <button disabled={queued||!!gesture} onclick={()=>{if(progress===100)progress=0;queued=true;playing=true}}>Simulate visitor</button>
    <input aria-label="Ball transfer sequence" type="range" bind:value={progress} step=".1" oninput={()=>{playing=false;queued=false;gesture=0}}/>
   </div>
   <p>MoveIt 2 festival reconstruction. Slot order comes from the event configuration. Paths, gestures and timing are illustrative.</p>
  {:else}
   {#each labels as name,i}
    <label>{name}<input step=".1" type="range" min={[-149,0,-169,-99,-69,-119,0][i]} max={[149,179,0,99,69,119,70][i]} bind:value={joints[i]}/><output>{joints[i]}{i===6?' mm':'°'}</output></label>
   {/each}
   <p>Manual inspection lasts until the next camera frame. No collision checks.</p>
  {/if}
 </div>
</div>
<style>
 .arm{height:clamp(260px,29vw,370px);overflow:hidden;contain:inline-size}
 img{width:100%;height:75%;object-fit:contain}
 label{display:grid;grid-template-columns:86px 1fr 52px;gap:5px;margin-bottom:10px;font-size:13px}
 output{text-align:right;font-size:12px}
 .controls input{width:100%;margin-top:12px}
 .grid-tray{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;width:132px;margin-bottom:12px}
 .grid-tray div{background:#b8c8d9;color:#31415a;display:grid;aspect-ratio:1;place-items:center;border-radius:9px;font-size:12px}
 .active{outline:2px solid var(--link)}
 i{width:62%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 20%,#536171,#101621);box-shadow:0 2px 4px #24314166}
 .white{background:radial-gradient(circle at 30% 20%,white,#e7e7e7)}
</style>
