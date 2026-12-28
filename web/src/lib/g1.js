import {Box3, Group, Mesh, Vector3} from 'three'
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {STLLoader} from 'three/addons/loaders/STLLoader.js'
import URDFLoader from 'urdf-loader'

// One download, preserving Unitree's filenames, URDF hierarchy and original STL bytes.
export async function loadDescription(src, file) {
  const response = await fetch(src)
  if (!response.ok) throw new Error('URDF download failed')
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()))
  const loader = new URDFLoader()
  const stl = new STLLoader()
  loader.loadMeshCb = (path, manager, material, done) => {
    const data = files[path]
    if (!data) throw new Error('Missing visual ' + path)
    done(new Mesh(stl.parse(data.buffer), material))
  }
  const xml = new TextDecoder().decode(files[file])
  const robot = loader.parse(xml)
  // Keep all link coordinates in ROS. Only the display frame uses Y up.
  robot.rotation.x = -Math.PI / 2
  return robot
}

export async function loadG1(src){
  const robot=await loadDescription(src,'g1_29dof_with_hand_rev_1_0.urdf')
  const root = new Group()
  root.add(robot)

  function pose(t) {
    // Illustrative pose in radians. URDFJoint applies each axis and limit.
    // Reach, grip, bring the hand in for inspection and release.
    const phase=t%6.4
    const ramp=(start,end)=>{
      const f=Math.min(1,Math.max(0,(phase-start)/(end-start)))
      return f*f*(3-2*f)
    }
    const reach=ramp(.05,1.45)-ramp(2.15,3.5)
    const grip=ramp(1.35,2.05)-ramp(4.2,4.95)
    const inspect=ramp(2.2,3.6)-ramp(4.85,6.35)
    const lean=ramp(0,1.4)-ramp(2.1,3.7)
    for (const [side, sign] of [['left', 1], ['right', -1]]) {
      const set = (name, value) => robot.setJointValue(side + '_' + name + '_joint', value)
      set('hip_pitch', -.12)
      set('knee', .24)
      set('ankle_pitch', -.12)
      const left=sign===1
      const curl=left?.12+grip*.95:.37
      set('shoulder_roll', left?.18+.12*inspect:-.19)
      set('shoulder_pitch', left?-.2-.94*reach-.12*inspect:.08+.14*lean)
      set('shoulder_yaw', left?-.35*inspect:0)
      set('elbow', left?.17+.93*reach-.71*inspect:1.04-.16*lean)
      set('wrist_pitch', left?.12*reach+.18*inspect:0)
      set('wrist_roll', left?.32+.64*inspect:-.55)
      set('hand_thumb_0',left?-.2-.35*grip:0)
      for (const digit of ['index', 'middle']) {
        set('hand_' + digit + '_0', -sign * curl)
        set('hand_' + digit + '_1', -sign * curl * .92)
      }
      set('hand_thumb_1', sign * curl * .6)
      set('hand_thumb_2', sign * curl * .7)
    }
    robot.setJointValue('waist_yaw_joint', -.22*reach+.14*inspect)
    robot.setJointValue('waist_pitch_joint', .14*lean+.06*inspect)
  }
  pose(0)
  const bounds = new Box3().setFromObject(robot, true)
  robot.position.sub(bounds.getCenter(new Vector3()))
  root.scale.setScalar(3.48 / bounds.getSize(new Vector3()).y)
  return {root, robot, pose, hand: robot.links.left_hand_palm_link}
}
