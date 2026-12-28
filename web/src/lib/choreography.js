import {createTimeline,splitText,stagger} from 'animejs'

export function choreography(plates){
 const headings=plates.slice(1).map(p=>{
   const {words}=splitText(p.querySelector('h2'),{words:true,chars:false,lines:false})
   return createTimeline({autoplay:false})
     .add(words,{opacity:[0,1],y:['70%','0%'],rotateX:[60,0],delay:stagger(38),duration:350,ease:'out(3)'},0)
     .add(words,{opacity:[1,0],y:['0%','-72%'],rotateX:[0,-64],delay:stagger(38),duration:340,ease:'in(2)'},550)
 })
 return (i,delta)=>{
   if(i)headings[i-1].seek((.5+delta)*1000)
 }
}
