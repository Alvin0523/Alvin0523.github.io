<script>
 import {onMount} from 'svelte'
 onMount(()=>{
   const query=new URLSearchParams(location.search)
   mobile=query.get('mode')==='nav'
 })
 import {url} from '../lib/url'
 import Arm from './Arm.svelte'
 let mobile=$state(false),distance=$state(0),playing=$state(false)
 let s=$derived(4.12*distance)
 $effect(()=>{
   if(!playing||!mobile)return
   const timer=setInterval(()=>{if(distance>=100)playing=false;else distance++},70)
   return ()=>clearInterval(timer)
 })
</script>
<div class="controls">
 <button aria-pressed={!mobile} onclick={()=>mobile=false}>Festival · MoveIt 2</button>
 <button aria-pressed={mobile} onclick={()=>mobile=true}>Mobile prototype · Nav2</button>
</div>
{#if mobile}
 <div class="split">
  <svg viewBox="0 0 330 220" role="img" aria-label="Schematic of a fixed route with three waypoints">
   <path d="M15 20H315V202H15ZM120 20V116H196V20" stroke="#8a9db8" fill="none" stroke-width="6"/>
   <path d="M68 52V162H260V52" fill="none" stroke="#99afd7" stroke-width="2" stroke-dasharray="4 3"/>
   <path d="M68 52V162H260V52" pathLength="100" stroke-dasharray={distance+' 100'} fill="none" stroke="#2954db" stroke-width="3"/>
   {#each [[68,52],[68,162],[260,162],[260,52]] as [x,y],i}
    <circle cx={x} cy={y} r="5" fill="#007b71"/><text x={x+9} y={y-6} font-size="11" fill="#273951">{i?'P'+i:'Start'}</text>
   {/each}
   <g transform={'translate('+Math.max(68,Math.min(260,s-42))+' '+Math.min(162,52+s,464-s)+') rotate('+(s<110?90:s<302?0:-90)+')'}>
    <rect x="-15" y="-11" width="30" height="22" rx="4" fill="#1d3968"/>
    <circle r="7" fill="#a5d2fb"/><path d="M0 0H16" stroke="#f7fafc" stroke-width="4"/>
   </g>
  </svg>
  <div>
   <img src={url('/scene/scout.webp')} alt="Scout Mini with elevated PiPER"/>
   <div class="controls">
    <button class="primary" onclick={()=>{if(distance>=100)distance=0;playing=!playing}}>{playing?'Pause':'Trace route'}</button>
    <input aria-label="Waypoint progress" type="range" bind:value={distance} oninput={()=>playing=false}/>
   </div>
   <p>Proposed Nav2 sequence · schematic route. The raised arm was intended to travel between stations. Narrow aisles at the festival led us to move PiPER to a table.</p>
   <button onclick={()=>mobile=false}>See the festival setup →</button>
  </div>
 </div>
{:else}<Arm festival/>{/if}
<style>
 img{width:100%;height:190px;object-fit:contain}
 svg{background:#f1f6fb;width:100%;border-radius:14px}
 .controls{margin:14px 0}
 input{flex:1}
</style>
