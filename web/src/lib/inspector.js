import {Box3, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer} from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

export function inspectG1(source) {
  const dialog = document.querySelector('#urdf-view')
  if (dialog.open) return
  dialog.showModal()
  const canvas = dialog.querySelector('canvas')
  const renderer = new WebGLRenderer({canvas, alpha:true, antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const robot = source.clone()
  for (const joint of Object.values(robot.joints)) {
    if (joint.jointType === 'revolute') joint.setJointValue(0)
  }
  robot.position.set(0, 0, 0)
  robot.updateMatrixWorld(true)
  const scene = new Scene()
  const light = new DirectionalLight(0xffffff, 2.1)
  light.position.set(4, 5, -3)
  scene.add(robot, light, new HemisphereLight(0xffffff, 0xa6b5cc, 1.28))
  const camera = new PerspectiveCamera(33, 1, .002, 25)
  const controls = new OrbitControls(camera, canvas)
  controls.minDistance = .04
  controls.maxDistance = 8
  const render = () => renderer.render(scene, camera)
  const buttons = dialog.querySelectorAll('[data-part]')
  const parts = {
    body: [robot, new Vector3(1,.08,-.55)],
    head: [robot.links.head_link, new Vector3(1,.05,-.6)],
    hand: [robot.links.left_hand_palm_link, new Vector3(.52,.47,-1)]
  }
  function focus(name) {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.part === name)))
    const [link, direction] = parts[name]
    const bounds = new Box3().setFromObject(link, true)
    const size = bounds.getSize(new Vector3())
    const distance = Math.max(size.y, Math.hypot(size.x, size.z)/camera.aspect) * (name === "hand" ? 2.55 : 2.15)
    bounds.getCenter(controls.target)
    camera.position.copy(controls.target).addScaledVector(direction.clone().normalize(), distance)
    controls.update()
    render()
  }
  function resize() {
    const {clientWidth:w, clientHeight:h} = canvas
    if (!w || !h) return
    renderer.setSize(w,h,false)
    camera.aspect = w/h
    camera.updateProjectionMatrix()
    render()
  }
  const toggle = dialog.querySelector('#oak')
  const status = dialog.querySelector('#oak-status')
  let kit, closed = false
  function cameraState(enabled) {
    toggle.setAttribute('aria-pressed',String(enabled))
    toggle.textContent = (enabled ? '− ' : '+ ') + 'OAK-D Pro W'
    toggle.disabled = false
    status.hidden = !enabled
    status.textContent = enabled ? 'Public Luxonis mesh on the NVIDIA OAK-D W mount. Approximate fit and angle.' : ''
  }
  cameraState(false)
  toggle.onclick = async () => {
    if (!kit) {
      toggle.disabled = true
      status.hidden = false
      status.textContent = 'Loading Luxonis camera and mount…'
      try {
        const {loadOak} = await import('./oak.js')
        kit = await loadOak()
        if (closed) return
      } catch {
        if (closed) return
        status.textContent = 'Camera unavailable. Select the camera again to retry.'
        toggle.disabled = false
        return
      }
    }
    const enable = !kit.parent
    if (enable) robot.links.torso_link.add(kit)
    else kit.removeFromParent()
    cameraState(enable)
    parts.head[1].set(1,enable ? -.52 : .05,-.6)
    focus('head')
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  controls.addEventListener('change', render)
  buttons.forEach(b => b.onclick = () => focus(b.dataset.part))
  focus('body')
  dialog.addEventListener('close', () => {
    closed = true
    toggle.onclick = null
    observer.disconnect()
    buttons.forEach(b => b.onclick = null)
    controls.dispose()
    renderer.dispose()
  }, {once:true})
}
