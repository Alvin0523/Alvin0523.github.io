<script>
 import {url} from '../lib/url'
 let {overlay=false}=$props()
 let frame=$state(0),left=$state(1),right=$state(2),split=$state(50)
 let gate=$state(true),flare=$state(true),map=$state(false)
 const names=['RGB','Baseline','Fine-tuned','Ground truth','Error']
 function panel(i){
   const fine=i>=2, alternate=fine&&frame===5
   const x=(alternate?[10,531,531,1027,1524]:[10,534,534,1033,1531])[i]
   const file=url('/lab/qual_'+(fine?'finetuned':'baseline')+'_000'+frame+'.png')
   return 'background-image:url("'+file+'");background-size:'+(alternate?1922:1921)/316*100+'% '+409/315*100+'%;background-position:'+x/((alternate?1922:1921)-316)*100+'% '+75/94*100+'%'
 }
</script>
{#if overlay}
 <div class="split">
  <div class="pool" class:map style:background-image={'url("'+url('/lab/localisation_demo.png')+'")'}>
   {#if !map}
    {#if flare}<span class="flare">Yellow flare · 1.3 m</span>{/if}
    {#if gate}<span class="gate">Gate</span>{/if}
   {/if}
  </div>
  <div>
   <div class="controls"><button aria-pressed={!map} onclick={()=>map=false}>Camera</button><button aria-pressed={map} onclick={()=>map=true}>3D localisation</button></div>
   <p>Recorded simulation frame from the underwater depth project. Switch between the vehicle camera and the corresponding ROS coordinate frames.</p>
   {#if !map}
    <div class="controls"><label><input type="checkbox" bind:checked={gate}/> Gate highlight</label><label><input type="checkbox" bind:checked={flare}/> Flare highlight</label></div>
    <p>The original detection labels stay visible under the highlights.</p>
   {/if}
  </div>
 </div>
{:else}
 <div class="split">
  <div class="compare" style:--split={split+'%'}>
   <div style={panel(right)}></div><div style={panel(left)} class="left"></div>
   <span>{names[left]}</span><span class="right">{names[right]}</span>
   <b>↔</b>
   <input aria-label="Compare depth predictions" type="range" min="0" max="100" bind:value={split}/>
  </div>
  <div>
   <div class="controls">
    {#each [[0,2],[1,2],[2,3],[0,4]] as pair}
     <button aria-pressed={left===pair[0]&&right===pair[1]} onclick={()=>{[left,right]=pair;split=50}}>{names[pair[0]]} / {names[pair[1]]}</button>
    {/each}
   </div>
   <p>Drag the divider across the same underwater frame. In the depth views, purple is closer and yellow is farther away.</p>
   <div class="frameStats">
    <strong>Frame {frame===0?1:2} · absolute relative error</strong>
    {#each (frame===0?[.650,.202]:[.858,.252]) as error,i}
     <div><span>{i?'Fine-tuned':'Baseline'}</span><i style:width={error*100+'%'}></i><output>{error.toFixed(3)}</output></div>
    {/each}
   </div>
   <div class="metric">59% lower error</div>
   <p>LoRA fine-tuning reduced absolute relative depth error on the MIMIR-UW SeaFloor benchmark. These are saved predictions from the evaluation.</p>
   <div class="controls">{#each [0,5] as f,i}<button aria-pressed={frame===f} onclick={()=>frame=f}>Frame {i+1}</button>{/each}</div>
  </div>
 </div>
{/if}
<style>
 .compare,.pool{position:relative;overflow:hidden;border-radius:12px;color:white}
 .compare{aspect-ratio:316/315;max-width:380px;width:100%;margin:auto}
 .compare div,.compare input{position:absolute;inset:0;width:100%;height:100%}
 .left{clip-path:inset(0 calc(100% - var(--split)) 0 0)}
 .compare input{opacity:0;cursor:ew-resize!important;touch-action:pan-y}
 .compare:focus-within{outline:3px solid var(--link)}
 .frameStats{margin:20px 0;font-size:13px}
 .frameStats div{display:grid;grid-template-columns:84px 1fr 44px;align-items:center;margin-top:7px;font-variant-numeric:tabular-nums}
 .frameStats i{display:block;height:8px;background:#8598ba;border-radius:8px}
 .frameStats div:last-child i{background:var(--ocean)}
 .compare span,.pool span{position:absolute;font-size:12px;padding:4px 8px;background:#09162ce0;border-radius:6px;top:12px;left:12px}
 .compare .right{right:12px;left:auto}
 b{position:absolute;left:var(--split);top:50%;transform:translate(-50%,-50%);background:white;color:#123;padding:6px;border-radius:50%;width:36px;text-align:center}
 b:before{content:'';position:absolute;left:50%;height:900px;top:-420px;border-left:2px solid white}
 b{isolation:isolate}b:before{z-index:-1}
 .pool{aspect-ratio:1.33;background-size:200% auto;background-position:left 68%}
 .pool.map{background-position:right center;aspect-ratio:1.16}
 .pool .gate{top:34%;left:43%;border:2px solid cyan}
 .pool .flare{left:auto;right:5%;top:2%;border:2px solid yellow}
</style>
