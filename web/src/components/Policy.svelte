<script>
 import {onMount} from 'svelte'
 onMount(()=>{
   const query=new URLSearchParams(location.search)
   tab=({episode:1,timing:2})[query.get('view')]??0
 })
 import {seekable} from '../lib/seekable.js'
 import {url} from '../lib/url'
 import Arm from './Arm.svelte'
 let ready=$state(false),tab=$state(0),latency=$state(200),overlap=$state(8),time=$state(0),video
 let wait=$derived(Math.round(Math.max(0,latency-overlap*1000/30)))
 let duration=$derived(50*1000/30)
 let scale=$derived(100/(duration*2+latency))
 let state=$state.raw([]),inspect=$state(false)
 $effect(()=>{
   if(tab!==1||!video)return
   const feed=video
   let id
   function advance(){
     time=feed.currentTime
     if(!feed.paused)id=requestAnimationFrame(advance)
   }
   feed.addEventListener('play',advance)
   return ()=>{cancelAnimationFrame(id);feed.removeEventListener('play',advance)}
 })
 $effect(()=>{
   if(tab===1&&!state.length)fetch(url('/lab/episode33.json')).then(r=>r.json()).then(d=>state=d)
 })
 let frame=$derived(Math.min(835,Math.round(time*30)))
</script>
<div class="controls modes">
 {#each ['Policy trial','Training episode','Inference timing'] as label,i}
  <button aria-pressed={tab===i} onclick={()=>{if(tab!==i){tab=i;ready=false;time=0;inspect=false}}}>{label}</button>
 {/each}
</div>
{#if tab===0}
 <div class="trial">
  <video controls playsinline preload="metadata" poster={url('/lab/trial.webp')} use:seekable={url('/lab/demo.mp4')} aria-label="Async and sync policy trials"></video>
  <div>
   <small>PHYSICAL TRIAL</small>
   <h4>Sort the balls by colour</h4>
   <p>Follow the same task under two inference schedules. Watch when the gripper pauses between movements.</p>
   <ol>
    <li>Table and wrist cameras + arm state</li>
    <li>“ball sorting” → π0.5</li>
    <li>50 actions per chunk</li>
    <li>PiPER controller · 30 Hz</li>
   </ol>
   <button onclick={()=>tab=2}>Why does overlap help? →</button>
  </div>
 </div>
{:else if tab===1}
 <small>TRAINING DATA · EPISODE 33</small>
 <h4>“black ball sorting”</h4>
 <p>Overhead on the left, wrist on the right. Scrub the recorded demonstration to inspect the six joint readings and the gripper. These are observations from training, separate from the policy trial.</p>
 <video bind:this={video} onloadedmetadata={()=>ready=true} ontimeupdate={()=>time=video.currentTime} onseeked={()=>time=video.currentTime} controls playsinline preload="metadata" use:seekable={url('/lab/episode33.mp4')} aria-label="Overhead and wrist training cameras"></video>
 <div class="controls seek">
  <button disabled={!ready} onclick={()=>{video.pause();video.currentTime=Math.max(frame-1,0)/30}} aria-label="Previous frame">−1</button>
  <input disabled={!ready} type="range" min="0" max="835" value={frame} aria-label="Camera frame" oninput={e=>{video.pause();video.currentTime=Number(e.currentTarget.value)/30}}/>
  <button disabled={!ready} onclick={()=>{video.pause();video.currentTime=Math.min(frame+1,835)/30}} aria-label="Next frame">+1</button>
  <output>Frame {frame+1} / 836</output>
 </div>
 {#if state[frame]}
  <div class="readings">
   {#each state[frame] as value,i}
    <div>{['Base','Shoulder','Elbow','Wrist roll','Wrist pitch','Tool roll','Gripper'][i]}
     <b>{value.toFixed(1)}%</b>
     <meter min={i===6?0:-100} max="100" {value}></meter>
    </div>
   {/each}
  </div>
  <p>Normalised follower state · 30 samples per second</p>
 {/if}
 <details bind:open={inspect}><summary>Inspect the 3D arm and joint limits</summary>
  {#if inspect}<Arm festival={false} externalFrame={frame}/>{/if}
 </details>
{:else}
 <div class="split">
  <div>
   {#each [false,true] as asyncMode}
    {@const start=duration-(asyncMode?overlap*1000/30:0)}
    {@const next=Math.max(start+latency,duration)}
    <div class="chart">
     <strong>{asyncMode?'Overlapping':'Synchronous'}</strong>
     <span>{asyncMode?wait:latency} ms idle</span>
     <div class="lane" title="Policy prediction"><i style:left={start*scale+'%'} style:width={latency*scale+'%'}></i></div>
     <div class="lane arm">
      <i style:width={duration*scale+'%'}>Chunk 1</i>
      <i style:left={next*scale+'%'} style:width={duration*scale+'%'}>Chunk 2</i>
     </div>
    </div>
   {/each}
   <p>Blue · policy inference &nbsp; Green · arm commands</p>
  </div>
  <div>
   <small>TIMING SIMULATION</small>
   <h4>Can the next chunk arrive in time?</h4>
   <label>Inference latency · {latency} ms<input type="range" min="50" max="700" step="10" bind:value={latency}/></label>
   <label>Overlap · {overlap} control steps<input type="range" min="0" max="8" bind:value={overlap}/></label>
   <p>At 30 Hz, {overlap} steps give the policy {Math.round(overlap*1000/30)} ms of lead time. {wait?'The arm still waits '+wait+' ms.':'The next chunk is ready before the arm runs out of commands.'}</p>
  </div>
 </div>
 <p>Illustrative timing with fixed latency and 50 actions per chunk. The example starts at the configured eight-step overlap. It does not measure inference speed from the video.</p>
{/if}
<style>
 .modes{margin:16px 0 24px}
 .trial{display:grid;grid-template-columns:1.95fr 1fr;gap:28px;align-items:center}
 video{background:#151a24;width:100%;border-radius:12px}
 h4{font-weight:680;font-size:22px;letter-spacing:-.035em;line-height:1.16;margin:10px 0}
 small{color:var(--ocean);font:600 11px monospace;letter-spacing:.09em}
 li{border-top:1px solid var(--line);font-size:13px;padding:9px 0}
 ol{margin-bottom:12px}
 .seek{margin:14px 0;font-size:13px}.seek input{flex:1}
 .readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:14px;font-size:12px}
 b,meter,label,input{display:block;width:100%}b{font-size:19px;font-variant-numeric:tabular-nums}
 summary{cursor:pointer;font-size:14px;font-weight:600;color:var(--link)}
 label,.chart{margin-top:20px;font-size:14px}label input{margin-top:8px}
 .chart span{float:right;color:var(--muted)}
 .lane{background:var(--line);position:relative;height:24px;border-radius:5px;margin-top:6px}
 i{position:absolute;background:#365ddd;height:100%;border-radius:4px}
 .arm i{background:#00776c;color:white;text-align:center;font:550 12px/24px sans-serif}
 @media(max-width:800px){.trial{grid-template-columns:1fr;gap:15px}}
</style>
