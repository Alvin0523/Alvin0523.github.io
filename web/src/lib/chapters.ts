// Each model has a deep link and a project, even when several share a scene.
export const chapters = [
 {id:'lucy',model:'lucy',name:'Lucy',text:'My first AUV at Mecatron and the 2025 Singapore AUV Challenge champion.',project:'mecatron-fleet'},
 {id:'sea',model:'kraken',name:'Kraken',text:'Explore how we planned underwater missions with behaviour trees.',project:'vlm-behavior-planning-auv'},
 {id:'kevin',model:'kevin',name:'Kevin',text:'An underwater vehicle from NTU Mecatron’s fleet.',project:'mecatron-fleet'},
 {id:'poseidon',model:'poseidon',name:'Poseidon',text:'Mecatron’s surface vessel, built on Blue Robotics’ BlueBoat.',project:'mecatron-fleet'},
 {id:'phoenix',model:'phoenix',name:'Phoenix',text:'The aerial platform in Mecatron’s maritime fleet.',project:'mecatron-fleet'},
 {id:'mdp',model:'car',name:'MDP car',text:'Our Ackermann car read signs and completed Task 2 in eight seconds.',project:'mdp-ackermann-car'},
 {id:'flight',model:'omninxt',name:'OmniNxt',text:'The ELEC5660 simulator quadrotor. Explore our flight paths and odometry experiments.',project:'uav-vio-evaluation'},
 {id:'waffle',model:'waffle',name:'TurtleBot3 Waffle',text:'I used LiDAR and frontier exploration to map an unknown arena at HKUST.',project:'turtlebot3-frontier-exploration'},
 {id:'burger',model:'burger',name:'TurtleBot3 Burger',text:'At HTX, I replaced the Raspberry Pi and LiDAR with a Jetson and a RealSense D435i.',project:'htx-ground-autonomy'},
 {id:'waveshare',model:'waveshare',name:'Waveshare tracked robot',text:'The same Jetson and camera, with a Pixhawk 6C Mini. UGV Beast reference chassis.',project:'htx-ground-autonomy'},
 {id:'scout',model:'scout',name:'Scout Mini + PiPER',text:'From a raised mobile arm to a fixed tabletop routine at the HKUST AI Film Festival.',project:'scout-piper-mobile-manipulator'},
 {id:'piper',model:'piper',name:'VLASH-PiPER',text:'We deployed a π0.5 policy on Jetson AGX Orin. The arm replays a training demonstration.',project:'vlash-piper'},
 {id:'airbot',model:'airbot',name:'AIRBOT Play',text:'I used GR-ConvNet v2 to pick up ten objects from RGB-D images.',project:'grconvnet-grasping'},
 {id:'manipulation',model:'g1',name:'Unitree G1 + Dex3',text:'Explore the public G1 model and read about my Isaac Lab work at HTX.',project:'htx-isaac-lab'}
]

// The gallery, playhead, chapter copy, model preload and project links all use this list.
type Stop = {
 name:string; topic:string; summary:string; eyebrow:string; title:[string,string]; detail:string
 models:string[]; poster:string; accent:string; light:string
 links:[string,string][]; source:[string,string,number,string]
}
export const tour:Stop[]=[
 {
   name:'Introduction',topic:'Introduction',summary:'',eyebrow:'Robotics & embodied AI',title:['Intelligence in the','physical world'],
   detail:'',models:[],poster:'intro',accent:'#f44a22',light:'#ff8963',links:[],
   source:['overview.js','const assembly=',4,'Select a group to bring its robots into the viewer. The thumbnails are animated in sequence using Anime.js.']
 },
 {
   name:'Mecatron fleet',topic:'Marine robotics',summary:'Autonomous missions below and above water',eyebrow:'NTU Mecatron  /  Autonomy',title:['Beyond the','surface.'],
   detail:'I started with Lucy, our winning AUV at the Singapore AUV Challenge. On Kraken, I worked on how a robot turns a mission into a sequence of underwater tasks.',
   models:['lucy','kraken','kevin','poseidon','phoenix'],poster:'fleet',accent:'#00878f',light:'#42dfda',
   links:[['Meet the fleet','mecatron-fleet/'],['Compare depth','underwater-da3/#demo'],['Mission planning','vlm-behavior-planning-auv/']],
   source:['motion.js','pivot.position.copy',3,'The viewer aligns a propeller with its end cap before attaching the blade.']
 },
 {
   name:'MDP car',topic:'Autonomous driving',summary:'Planning routes to inspect signs and race home',eyebrow:'NTU MDP  /  Motion planning',title:['Read the','course.'],
   detail:'Our Ackermann car had two jobs. First, visit each image card and face the camera towards it. Then follow the arrows and race home. We won the second task in eight seconds.',
   models:['car'],poster:'car',accent:'#e34632',light:'#ff826e',
   links:[['Task 1 · Visit targets','mdp-ackermann-car/#demo'],['Task 2 · Follow arrows','mdp-ackermann-car/?task=2#demo']],
   source:['motion.js','const curvature=',3,'The web model follows a short S-bend. Steering depends on path curvature and wheelbase.']
 },
 {
   name:'OmniNxt',topic:'Aerial robotics',summary:'Measuring drift in visual–inertial odometry',eyebrow:'HKUST  /  Aerial robotics',title:['Trace the','flight.'],
   detail:'How far does an estimated flight path drift from the real one? I compared visual–inertial odometry against ground truth on a circle and a figure eight.',
   models:['omninxt'],poster:'omninxt',accent:'#345ae2',light:'#95b7ff',
   links:[['Compare trajectories','uav-vio-evaluation/#demo'],['Flight recording','uav-vio-evaluation/#flight-recording']],
   source:['Flight.svelte','let traces=',2,'The flight demo projects both 3D paths and measures the gap at each recorded sample.']
 },
 {
   name:'TurtleBot3 Waffle',topic:'Exploration',summary:'Mapping the unknown with LiDAR',eyebrow:'HKUST  /  Frontier exploration',title:['Map the','unknown.'],
   detail:'At the edge of a LiDAR scan, free space meets the unknown. I used those boundaries to help a TurtleBot3 Waffle decide where to go next.',
   models:['waffle'],poster:'waffle',accent:'#14834c',light:'#69de91',
   links:[['Choose frontiers','turtlebot3-frontier-exploration/#demo'],['Mapping strategy','turtlebot3-frontier-exploration/']],
   source:['explore.js','const angle=Math.atan2',3,'The simulator ranks reachable frontiers using the robot’s heading and travel distance.']
 },
 {
   name:'HTX ground robots',topic:'Ground autonomy',summary:'Moving a vision system from wheels to tracks',eyebrow:'HTX  /  Ground autonomy',title:['Wheels to','tracks.'],
   detail:'I swapped the Burger’s Raspberry Pi and LiDAR for a Jetson and RealSense. Then I moved that stack to a Waveshare tracked base with a Pixhawk 6C Mini.',
   models:['burger','waveshare'],poster:'ground',accent:'#bd5d04',light:'#ffc35c',
   links:[['Explore the Burger','htx-ground-autonomy/#demo'],['Tracked platform','htx-ground-autonomy/?base=tracked#demo']],
   source:['hardware.js','export function trackedPlatform',4,'The viewer uses Waveshare’s UGV Beast URDF as a reference. The exact HTX chassis revision is unconfirmed. The electronics mounts are approximate.']
 },
 {
   name:'Scout Mini + PiPER',topic:'Mobile manipulation',summary:'Combining navigation and arm motion',eyebrow:'HKUST CKSRI  /  Mobile manipulation',title:['From aisle','to table.'],
   detail:'I mounted PiPER above a Scout Mini for a planned Nav2 route. The festival aisles were too narrow, so I moved the arm to a table. It ran a fixed MoveIt 2 sequence for over eight hours.',
   models:['scout'],poster:'scout',accent:'#9b43c7',light:'#da99ff',
   links:[['Nav2 route','scout-piper-mobile-manipulator/?mode=nav#demo'],['MoveIt 2 sequence','scout-piper-mobile-manipulator/#demo']],
   source:['motion.js','const phase=t*Math.PI',4,'An illustrative joint cycle for the mobile prototype. The festival replay uses the tabletop configuration.']
 },
 {
   name:'PiPER + AIRBOT',topic:'Robot learning',summary:'Teaching arms to grasp and sort objects',eyebrow:'HKUST  /  Robot learning',title:['Learning to','grasp.'],
   detail:'We deployed a fine-tuned π0.5 policy on a Jetson AGX Orin to sort balls with PiPER. In a separate experiment, I used GR-ConvNet v2 to guide AIRBOT’s grasp from RGB-D images.',
   models:['piper','airbot'],poster:'arms',accent:'#cf276c',light:'#ff91bb',
   links:[['π0.5 trial','vlash-piper/#demo'],['Wrist camera','vlash-piper/?view=episode#demo'],['Policy timing','vlash-piper/?view=timing#demo'],['AIRBOT grasping','grconvnet-grasping/']],
   source:['motion.js','const frame=(t*30',4,'PiPER interpolates recorded training frames at 30 Hz. The policy trial is a separate recording.']
 },
 {
   name:'Unitree G1',topic:'Humanoid intelligence',summary:'Evaluating robot policies in Isaac Lab',eyebrow:'HTX  /  Embodied AI',title:['Humanoid','control.'],
   detail:'At HTX, I evaluate robot policies in Isaac Lab. Explore the public Unitree G1 model, inspect its joint hierarchy and follow a Dex3 hand as it closes.',
   models:['g1'],poster:'humanoid',accent:'#6049dd',light:'#b1a2ff',
   links:[['Explore Dex3','@hand'],['Isaac Lab','htx-isaac-lab/'],['Inspect URDF','@inspect']],
   source:['g1.js',"set('hand_thumb_0'",5,'This pose uses the public URDF joint limits. The gesture is illustrative.']
 }
]

// New stops appear in the gallery, including those without a preferred position.
const order=['g1','piper','lucy','omninxt','waffle','car','burger','scout']
const rank=(model:string)=>order.includes(model)?order.indexOf(model):order.length
export const groups=tour.map((group,i)=>({...group,i})).slice(1)
 .sort((a,b)=>rank(a.models[0])-rank(b.models[0]))

// The homepage uses lighter assets where available.
export const featured=new Set(['g1','car','piper','scout','airbot','omninxt','waffle','burger','kraken'])
export function modelFile(model:string){
 return model==='g1'?'g1-display.zip':model==='omninxt'?'omninxt.zip':model+'.glb'
}
