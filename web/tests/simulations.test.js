import test from 'node:test'
import assert from 'node:assert/strict'
import {solve,initial,directions} from '../src/lib/inspection.js'
import {simulate} from '../src/lib/explore.js'

test('Task 1 visits all eight default image faces, looking left at each',()=>{
 const {path,stops}=solve(initial)
 assert.equal(new Set(stops.map(s=>s.i)).size,8)
 for(const {i,at} of stops){
   const [x,y,face]=initial[i],[dx,dy]=directions[face]
   const [cx,cy,a]=path[at]
   assert.ok(Math.hypot(cx-x-30*dx,cy-y-30*dy)<1e-6)
   assert.ok(Math.hypot(-Math.sin(a)+dx,Math.cos(a)+dy)<1e-6)
 }
})
test('Changing image direction changes reachability at a wall',()=>{
 assert.equal(solve([[5,85,2]]).stops.length,0)
 assert.equal(solve([[5,85,0]]).stops.length,1)
})
test('Waffle explores reachable space and favours goals ahead',()=>{
 const frames=simulate(45,4)
 assert.ok(frames.length>1&&frames.length<100)
 assert.equal(frames.at(-1).choices.length,0)
 assert.ok(frames.at(-1).coverage>frames[0].coverage)
 for(const [i,f] of frames.entries()){
   if(i)assert.ok(f.coverage>=frames[i-1].coverage)
   if(f.choices.some(c=>c.ahead))assert.equal(f.choices[0].ahead,true)
   for(const cell of f.route)assert.equal(f.grid[cell],1)
 }
})
