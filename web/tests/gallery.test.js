import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {tour,chapters,groups,featured,modelFile} from '../src/lib/chapters.ts'
import {layout} from '../src/lib/sceneLayout.js'

test('Every robot has a reachable stop and a project',()=>{
 const names=chapters.map(c=>c.model)
 assert.equal(new Set(names).size,names.length)
 assert.equal(new Set(chapters.map(c=>c.id)).size,names.length)
 assert.deepEqual(new Set(tour.flatMap(s=>s.models)),new Set(names))
 for(const c of chapters)assert.ok(existsSync(new URL('../src/content/projects/'+c.project+'.md',import.meta.url)),c.name)
})

test('Every stop has a poster, and all groups have fallback picking coordinates',()=>{
 for(const stop of tour.slice(1)){
   assert.ok(existsSync(new URL('../public/scene/'+stop.poster+'.webp',import.meta.url)),stop.name)
   assert.ok(stop.models.length)
   if(stop.models.length>1)for(const model of stop.models){
     const [x,y,w]=layout[model]
     assert.ok([x,y,w].every(n=>n>0&&n<1),model)
   }
 }
})

test('The MDP tasks and the two separate PiPER projects keep distinct destinations',()=>{
 const linksFor=model=>tour.find(t=>t.models.includes(model)).links.map(l=>l[1])
 assert.deepEqual(linksFor('car'),['mdp-ackermann-car/#demo','mdp-ackermann-car/?task=2#demo'])
 assert.ok(linksFor('piper').every(href=>!href.includes('scout-piper')))
 assert.ok(linksFor('scout').every(href=>href.includes('scout-piper')))
})

test('The opening has no robot and Kraken first appears in the fleet',()=>{
 assert.deepEqual(tour[0].models,[])
 assert.equal(tour[0].name,'Introduction')
 assert.ok(tour[1].models.includes('kraken'))
})

import {reference,ribbon,smooth} from '../src/lib/trajectory.js'
import recording from '../public/lab/curved_eight.json' with {type:'json'}

test('The OmniNxt transition follows the reference positions in the flight recording',()=>{
 for(const i of [0,132,recording.length-1]){
   const [,x,y,z]=recording[i]
   assert.deepEqual(reference(i/(recording.length-1)),[y-.45,x,z-.72])
 }
 const points=ribbon(320,19)
 assert.equal(points.length,6080)
 for(const point of points){
   assert.ok(Object.values(point).every(Number.isFinite))
   assert.ok(Math.abs(Math.hypot(point.nx,point.ny)-1)<1e-6)
 }
})

test('The robot and particle ramps clamp and reverse symmetrically',()=>{
 for(const x of [-1,0,.125,.25,.5,.75,1,2]){
   assert.equal(smooth(0,1,x)+smooth(1,0,x),1)
 }
})

test('Each featured robot has a project chapter, mesh and fallback image',()=>{
 assert.ok(featured.size>0)
 for(const model of featured){
   assert.ok(chapters.some(c=>c.model===model),model)
   for(const asset of ['models/'+modelFile(model),'scene/home-'+model+'.webp']){
     assert.ok(existsSync(new URL('../public/'+asset,import.meta.url)),asset)
   }
 }
})

test('The topic index covers all gallery stops after the introduction',()=>{
 assert.deepEqual(groups.map(g=>g.i).sort((a,b)=>a-b),tour.slice(1).map((_,i)=>i+1))
 const topics=tour.slice(1).map(s=>s.topic)
 assert.equal(new Set(topics).size,topics.length)
 for(const group of tour.slice(1))assert.ok(group.topic&&group.summary)
})
