import sys
from rosbags.highlevel import AnyReader
from pathlib import Path
import numpy as np,json
for name in ['curved_eight','circle']:
 with AnyReader([Path(sys.argv[1])/(name+'.bag')]) as r:
  paths={}
  for c,t,data in r.messages(connections=[c for c in r.connections if c.topic in ['/ekf/cam_ekf_odom','/vrpn_client_node/G3/pose','/ekf/ekf_odom','/position_cmd']]):
   msg=r.deserialize(data,c.msgtype)
   v=msg if c.topic=='/position_cmd' else msg.pose
   if hasattr(v,'pose'):v=v.pose
   pos=v.position
   paths.setdefault(c.topic,[]).append([(t-r.start_time)*1e-9,pos.x,pos.y,pos.z])
  for k,v in paths.items():print(k,np.round([v[0],v[-1],np.min(v,0),np.max(v,0)],2).tolist())
  ts=np.linspace(paths['/position_cmd'][0][0],paths['/position_cmd'][-1][0],400)
  out=[ts-ts[0]]
  for k in ['/vrpn_client_node/G3/pose','/ekf/cam_ekf_odom','/ekf/ekf_odom']:
   x=np.array(paths[k]).T
   out.extend([np.interp(ts,x[0],y) for y in x[1:]])
  json.dump(np.array(out).T.round(4).tolist(),open('public/lab/'+name+'.json','w'))
