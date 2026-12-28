<script>
 import {onMount} from 'svelte'
 onMount(()=>{
   const query=new URLSearchParams(location.search)
   task=query.get('task')==='2'?2:1
 })
 import {seekable} from '../lib/seekable.js'
 import {url} from '../lib/url'
 import Planner from './Planner.svelte'
 import Task2 from './Task2.svelte'
 let task=$state(1),replay=$state(false)
</script>
<div class="switches">
 <div class="controls">{#each ['Task 1 · Inspect images','Task 2 · Follow arrows'] as label,i}
  <button aria-pressed={task===i+1} onclick={()=>task=i+1}>{label}</button>
 {/each}</div>
 <div class="controls">{#each ['Simulation','Real replay'] as label,i}
  <button aria-pressed={replay===!!i} onclick={()=>replay=!!i}>{label}</button>
 {/each}</div>
</div>
{#if replay}
 {#key task}
  <video use:seekable={url('/lab/mdp-task'+task+'.mp4')} controls playsinline preload="metadata" aria-label={'Task '+task+' Foxglove replay'}></video>
 {/key}
 <p>Real robot · Foxglove recording from the team repository. {task===1?'Watch the left camera read the cards as the car visits the blocks. Competition result of 7 out of 8 in 52 seconds.':'Watch the front camera detect arrows as the car rounds both obstacles. Competition result of first place in 8 seconds.'}</p>
{:else if task===1}<Planner/>{:else}<Task2/>{/if}
<style>
 video{border-radius:12px;width:min(100%,880px);margin:auto}
 .switches{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin:18px 0 24px}
</style>
