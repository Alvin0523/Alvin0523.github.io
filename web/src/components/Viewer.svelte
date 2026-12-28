<script>
  import {Canvas,T} from '@threlte/core'
  import {OrbitControls} from '@threlte/extras'
  import Mechanism from './Mechanism.svelte'
  let {id,angle,model}=$props()
</script>
<Canvas renderMode="on-demand" dpr={1.5}>
  <T.PerspectiveCamera makeDefault position={[[4,3.2,6],[5.4,2.2,5.5],[5,3.2,6]][id]} fov={25}>
    <OrbitControls enableZoom={false} enablePan={false} enableDamping={false}/>
  </T.PerspectiveCamera>
  <T.HemisphereLight intensity={1.2} groundColor="#c3cbd9"/>
  <T.DirectionalLight position={[2,6,4]} intensity={2.8}/>
  <T.DirectionalLight position={[-3,4,-3]} intensity={1.6}/>
  <Mechanism {model} {angle}/>
</Canvas>
