<script>
  import {T,useThrelte} from '@threlte/core'
  let {model,angle}=$props()
  const {invalidate}=useThrelte()
  $effect(()=>{
    model.refresh=invalidate
    model.pose(angle)
    invalidate()
  })
</script>
<T is={model.root}/>
