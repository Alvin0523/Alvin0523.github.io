// The home recording and the inspector share a clock and the same pose.
export function mount(el){
 const canvas=el.querySelector('canvas'),hint=el.querySelector('.rig-label')
 const inspector=el.querySelector('.rig-inspect'),toggle=el.querySelector('.rig-caption button'),range=el.querySelector('input')
 const key=el.dataset.key
 let engine,down
 function change(open){
  if(open)el.dispatchEvent(new CustomEvent('freeze'))
  inspector.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
  hint.hidden=true
  if(open)inspector.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'none'}],{duration:160})
 }
 toggle.onclick=()=>change(inspector.hidden)
 el.querySelector('.rig-close').onclick=()=>change(false)
 el.addEventListener('keydown',e=>{
   if(e.key==='Escape'){change(false);toggle.focus()}
 })
 el.addEventListener('close-inspector',()=>change(false))
 el.setSample=value=>{
   if(range)range.value=value
   const out=el.querySelector('output')
   if(out)out.textContent=key==='car'?value+'°':+value+1
   engine?.update(value)
 }
 if(range)range.oninput=()=>el.setSample(+range.value)
 const io=new IntersectionObserver(async entries=>{
  if(!entries[0].isIntersecting||el.dataset.init)return
  io.disconnect()
  el.dataset.init='yes'
  try{
   if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL 2 unavailable')
   const {makeRig}=await import('./rigScene.js')
   engine=await makeRig(canvas,key,el.dataset.base)
   const resize=()=>engine.resize(canvas.clientWidth,canvas.clientHeight)
   resize()
   new ResizeObserver(resize).observe(canvas)
   engine.update(+(range?.value??0))
   el.querySelector('img').hidden=true
   el.dataset.loaded='yes'
  }catch(err){
   el.dataset.off='yes'
   canvas.hidden=true
   toggle.hidden=true
   console.warn('Static hardware view',err)
  }
 },{rootMargin:'120px'})
 io.observe(el)
 const xy=e=>{
  const r=canvas.getBoundingClientRect()
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
 }
 function clear(){delete canvas.dataset.hit;hint.hidden=true}
 canvas.onpointerleave=clear
 canvas.onpointerdown=e=>{
   if(!engine)return
   down={x:e.clientX,y:e.clientY,turned:false}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(!engine)return
   if(down){
    if(!down.turned&&Math.abs(e.clientX-down.x)<4)return
    clear()
    down.turned=true
    engine.turn((e.clientX-down.x)/canvas.clientWidth*5)
    down.x=e.clientX
    return
   }
   if(e.pointerType==='touch')return
   const [x,y]=xy(e)
   const label=engine.pick(x,y)
   if(!label)return clear()
   hint.textContent=label
   canvas.dataset.hit=''
   hint.hidden=!inspector.hidden
   hint.style.left=Math.min(canvas.clientWidth-92,Math.max(92,canvas.clientWidth*x))+'px'
   hint.style.top=Math.max(42,y*canvas.clientHeight-10)+'px'
 }
 canvas.onpointerup=e=>{
   if(down&&!down.turned&&engine.pick(...xy(e)))change(inspector.hidden)
   down=null
 }
 canvas.onpointercancel=()=>down=null
 canvas.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key))e.preventDefault()
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')engine?.turn(e.key==='ArrowRight'?.16:-.16)
  if(e.key==='Enter'||e.key===' ')change(inspector.hidden)
 }
}
