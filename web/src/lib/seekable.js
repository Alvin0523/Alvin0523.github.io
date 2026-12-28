// A static preview host may ignore byte ranges. In that case the response
// already contains the whole short recording. A blob URL makes it seekable.
export function seekable(node,src){
 const controller=new AbortController()
 let objectUrl
 fetch(src,{headers:{Range:'bytes=0-1'},signal:controller.signal}).then(async res=>{
   if(res.status===200){
     const file=await res.blob()
     if(controller.signal.aborted)return
     objectUrl=URL.createObjectURL(file)
     node.src=objectUrl
   }else{
     res.body?.cancel()
     if(!controller.signal.aborted)node.src=src
   }
 }).catch(()=>{if(!controller.signal.aborted)node.src=src})
 return {destroy(){
   controller.abort()
   if(objectUrl)URL.revokeObjectURL(objectUrl)
 }}
}
