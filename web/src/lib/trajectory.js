// Reference XYZ positions from the curved-eight recording used in the VIO demo.
// The ribbon's width and twist are display parameters, independent of flight error.
import samples from '../../public/lab/curved_eight.json' with {type:'json'}

const tau=Math.PI*2
export const clamp=x=>Math.max(0,Math.min(1,x))
export function smooth(a,b,v){
 const x=clamp((v-a)/(b-a))
 return x*x*(3-2*x)
}
export function reference(t){
 const index=t*(samples.length-1)
 const i=Math.min(Math.floor(index),samples.length-2)
 const at=k=>samples[i][k]+(samples[i+1][k]-samples[i][k])*(index-i)
 return [at(2)-.45,at(1),at(3)-.72]
}

// Parallel strands around a projected flight path. The same point index
// stays on the same strand when the user scrolls in either direction.
export function ribbon(columns,rows){
 const points=[]
 for(let j=0;j<columns;j++){
   const t=j/columns
   const [u,v,z]=reference(t)
   const [a,b]=reference((j+1)/columns)
   const angle=Math.atan2(b-v,a-u)
   for(let k=0;k<rows;k++){
     const side=2*k/(rows-1)-1
     points.push({t,u,v,z,side,nx:-Math.sin(angle),ny:Math.cos(angle),
       phase:t*tau*3+side*.52})
   }
 }
 return points
}
