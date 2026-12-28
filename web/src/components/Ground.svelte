<script>
 import {onMount} from 'svelte'
 onMount(()=>{
   const query=new URLSearchParams(location.search)
   tank=query.get('base')==='tracked'
 })
 import {url} from '../lib/url'
 let tank=$state(false),step=$state(0)
 const flow=['RealSense D435i','Jetson · nvblox','Nav2 costmap','Drive controller']
 const info=['Depth frames replace the top-mounted LiDAR as the source of obstacle data.','On the Jetson, Isaac ROS nvblox integrates depth into a 3D map using 5 cm voxels.','The navigation stack uses the mapped obstacles to plan around occupied space.']
</script>
<div class="split">
 <div>
  <div class="platforms">
   <img src={url('/scene/ground.webp')} alt="Modified Burger and Waveshare UGV Beast reference model"/>
   <div class:tank></div>
  </div>
  <div class="controls">
   <button aria-pressed={!tank} onclick={()=>tank=false}>TurtleBot3 Burger</button>
   <button aria-pressed={tank} onclick={()=>tank=true}>Waveshare tracked robot</button>
  </div>
 </div>
 <div>
  <h4>{tank?'Tracks and a Pixhawk 6C Mini':'Wheels and a new sensor stack'}</h4>
  <p>{tank?'I moved the camera and Jetson across and replaced the onboard microcontroller.':'I replaced the Raspberry Pi with a Jetson and installed the depth camera in place of the LiDAR.'}</p>
  <div class="controls">{#each flow as title,i}<button aria-pressed={step===i} onclick={()=>step=i}>{i+1} · {title}</button>{/each}</div>
  <p>{info[step]??(tank?'The Pixhawk 6C Mini runs ArduPilot on the tracked base.':'The Burger executes velocity commands through its wheeled base.')}</p>
 </div>
</div>
<p>The viewer uses Waveshare’s UGV Beast as a reference. The exact HTX chassis revision is unconfirmed. The sensor mounts are approximate.</p>
<style>
 .platforms{position:relative}.platforms div{position:absolute;inset:0 0 0 50%;background:color-mix(in srgb,var(--paper) 76%,transparent);border-radius:12px}
 .platforms .tank{transform:translateX(-100%)}
 @media(prefers-reduced-motion:no-preference){.platforms div{transition:transform .38s}}
 .controls{margin:16px 0}
 h4{font-size:22px;font-weight:650;line-height:1.2}
</style>
