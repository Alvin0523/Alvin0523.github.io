import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group} from 'three'
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {trackedPlatform} from '../src/lib/hardware.js'

test('Waveshare reference loads five local meshes without the stock pan-tilt or LiDAR',async()=>{
 const files=unzipSync(await readFile(new URL('../public/models/waveshare.zip',import.meta.url)))
 const xml=new TextDecoder().decode(files['ugv_beast.urdf'])
 const paths=new Set([...xml.matchAll(/filename="([^"]+)"/g)].map(m=>m[1]))
 assert.equal(paths.size,5)
 for(const path of paths)assert.ok(files[path]?.length>84,path)
 assert.equal([...xml.matchAll(/type="continuous"/g)].length,4)
 assert.doesNotMatch(xml,/base_lidar_link|pt_camera_link|3d_camera_link/)
 assert.ok(files.LICENSE)
})

test('The tread pads advance with the base and return to the starting pose',()=>{
 const robot=new Group()
 robot.joints={}
 const model=trackedPlatform(robot,new Group())
 const pads=model.root.children.find(node=>node.isInstancedMesh)
 model.pose(0)
 const rest=pads.instanceMatrix.array.slice()
 model.pose(1)
 assert.notDeepEqual(pads.instanceMatrix.array,rest)
 assert.ok(pads.instanceMatrix.array.every(Number.isFinite))
 model.pose(0)
 assert.deepEqual(pads.instanceMatrix.array,rest)
})
