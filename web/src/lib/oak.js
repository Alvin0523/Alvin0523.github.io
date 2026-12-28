import {Group, Mesh, MeshPhongMaterial} from 'three'
import {STLLoader} from 'three/addons/loaders/STLLoader.js'
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {url} from './url'

// Reference assembly only. No private extrinsics or robot files.
// NVlabs' mount is designed for the OAK-D W, not verified for the Pro W.
export async function loadOak() {
  const response = await fetch(url('/models/oak.zip'))
  if (!response.ok) throw new Error('Camera mesh unavailable')
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()))
  const loader = new STLLoader()
  const assembly = new Group()
  const mount = new Mesh(loader.parse(files['mount.stl'].buffer), new MeshPhongMaterial({color:0x323641}))
  mount.scale.setScalar(.001)
  mount.rotation.z = Math.PI
  assembly.add(mount)

  // Centre of the printed face in mm, facing down 46° according to the STEP normal.
  const face = new Group()
  face.position.set(-.005755, 0, -.025057)
  face.rotation.y = 46 * Math.PI / 180
  assembly.add(face)
  // The public G1 D435 optical origin gives an approximate centreline height.
  assembly.position.set(.04416, 0, .46798)
  // Display outside the integrated sensor cover in the stock head STL.
  assembly.position.x += .036 * Math.cos(face.rotation.y)
  assembly.position.z -= .036 * Math.sin(face.rotation.y)

  const geometry = loader.parse(files['oak.stl'].buffer)
  // Contiguous glass, case and lens components in the pinned Luxonis STL.
  geometry.addGroup(0,4488,1)
  geometry.addGroup(4488,553878,0)
  geometry.addGroup(558366,3264,2)
  geometry.addGroup(561630,177288,0)
  const camera = new Mesh(geometry, [
    new MeshPhongMaterial({color:0x58616e}),
    new MeshPhongMaterial({color:0x122039,transparent:true,opacity:.32,depthWrite:false,shininess:85}),
    new MeshPhongMaterial({color:0x080f1d,specular:0x5686c3,shininess:50})
  ])
  // STL +Z faces forward, +Y points up. Centre the rear housing on the mount.
  camera.rotation.set(Math.PI/2, 0, Math.PI/2, 'ZYX')
  camera.position.set(-.0000214, -.0485154, -.01477)
  face.add(camera)
  return assembly
}
