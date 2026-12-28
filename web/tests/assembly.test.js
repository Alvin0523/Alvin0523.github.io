import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loader} from '../src/lib/robots.js'
import {krakenMotion} from '../src/lib/motion.js'
import {assembly} from '../src/lib/assembly.js'
import {Vector3} from 'three'

test('Kraken keeps all eight rotor shafts aligned during separation and reassembly',async()=>{
 const data=await readFile(new URL('../public/models/kraken.glb',import.meta.url))
 const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const spin=krakenMotion({scene,pose:()=>{}})
 const explode=assembly(scene)
 const rotors=scene.children.filter(c=>c.userData.rotor!==undefined)
 assert.equal(rotors.length,8)
 const start=scene.children.map(c=>c.position.clone())
 for(const amount of [.5,1,0]){
   spin(amount)
   explode(amount)
   for(const rotor of rotors){
     const cap=scene.getObjectByName('mesh_8_instance_'+rotor.userData.rotor)
     const shaft=cap.localToWorld(cap.geometry.boundingBox.getCenter(new Vector3()))
     assert.ok(shaft.distanceTo(rotor.getWorldPosition(new Vector3()))<1e-6)
     const moved=rotor.position.distanceTo(start[scene.children.indexOf(rotor)])
     assert.ok(amount ? moved>.05 : moved===0)
   }
 }
 scene.children.forEach((node,i)=>assert.deepEqual(node.position,start[i]))
})
