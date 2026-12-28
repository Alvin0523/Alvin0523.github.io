<script>
 import {demos} from '../lib/demos.js'
 import {url} from '../lib/url'
 import Depth from './Depth.svelte'
 import Mdp from './Mdp.svelte'
 import Policy from './Policy.svelte'
 import Scout from './Scout.svelte'
 import Explore from './Explore.svelte'
 import Ground from './Ground.svelte'
 import Flight from './Flight.svelte'
 let {project=''}=$props()
 let selected=$state(0)
 let id=$derived(project?demos.findIndex(d=>d[0]===project):selected)
</script>
<div class="experiments" id="demo">
 {#if !project}
  <h2>Interactive demos</h2>
  <nav aria-label="Demo selection">
   {#each demos as demo,i}<button aria-pressed={i===id} onclick={()=>selected=i}>{demo[1]}</button>{/each}
  </nav>
 {/if}
 {#key id}
  <section>
   <div class="title"><h3>{demos[id][2]}</h3>
   {#if !project}<a href={url('/projects/'+demos[id][0]+'/')}>Project ↗</a>{/if}</div>
   {#if id===0||id===5}<Depth overlay={id===5}/>
   {:else if id===1}<Mdp/>
   {:else if id===2}<Policy/>
   {:else if id===3}<Flight/>
   {:else if id===4}<Scout/>
   {:else if id===6}<Explore/>
   {:else if id===7}<Ground/>{/if}
  </section>
 {/key}
</div>
<style>
 .experiments{margin:28px 0 52px;scroll-margin:24px}
 h2{font-size:clamp(28px,3.6vw,44px)}
 nav,.title,.experiments :global(.controls){display:flex;align-items:center;flex-wrap:wrap;gap:9px}
 nav{margin:20px 0}
 .title{justify-content:space-between;margin-bottom:18px}
 .title a{font-weight:650;color:var(--link);font-size:14px}
 h3{font-size:clamp(21px,2vw,28px)}
 section{padding:clamp(14px,2vw,26px);border:1px solid var(--line);border-radius:18px;background:linear-gradient(135deg,var(--wash),transparent);}
 @media(prefers-reduced-motion:no-preference){section{animation:rise .35s ease-out}}
 @keyframes rise{from{opacity:.2;transform:translateY(6px)}}
 .experiments :global(button){font-size:14px;padding:7px 13px;border:1px solid var(--line);border-radius:9px;font-weight:620;cursor:pointer}
 .experiments :global(button:hover){border-color:var(--link)}
 .experiments :global(button[aria-pressed=true]),.experiments :global(button.primary){background:var(--link);color:var(--paper);border-color:transparent}
 .experiments :global(input){accent-color:var(--link);cursor:pointer;max-width:100%;min-width:0}
 .experiments :global(button:disabled){opacity:.45;cursor:default}
 .experiments :global(button:hover:not(:disabled)){border-color:var(--link)}
 .experiments :global(p){font-size:14px;line-height:1.6;margin:12px 0}
 .experiments :global(.split){display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:5%}
 .experiments :global(.split>*){min-width:0}
 .experiments :global(.metric){font-size:clamp(24px,3vw,42px);color:var(--link);letter-spacing:-.045em;font-weight:760}
 @media(max-width:720px){.experiments :global(.split){grid-template-columns:1fr;gap:14px}.experiments :global(button){font-size:12px;padding:6px 9px}}
</style>
