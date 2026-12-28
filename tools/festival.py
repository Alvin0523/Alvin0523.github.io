"""Reconstruct the piper1 event sequence for display from HKUST's slot layout.
Inputs are the PiPER URDF and ai_film/config/chess.yaml from agx_arm_ros.
The replay approximates the TCP and joint path, with no hardware interface.
"""
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
import yaml
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

config = yaml.safe_load(Path(sys.argv[2]).read_text())
joints = ET.parse(sys.argv[1]).findall('joint')[1:7]
transforms = []
for joint in joints:
    origin = joint.find('origin')
    offset = np.fromstring(origin.get('xyz'), sep=' ')
    rotation = Rotation.from_euler('xyz', np.fromstring(origin.get('rpy'), sep=' '))
    transforms.append((offset, rotation.as_matrix()))


def forward(q):
    pos, rot = np.zeros(3), np.eye(3)
    for (offset, rotation), angle in zip(transforms, q):
        pos += rot @ offset
        rot = rot @ rotation @ Rotation.from_rotvec([0, 0, angle]).as_matrix()
    return pos + rot[:, 2] * .2, rot[:, 2]


def solve(x, y, z):
    seed = [np.arctan2(y, x), 1.4, -.8, 0, 1.15, 0]
    target = np.array([x, y, z])
    def residual(q):
        tip, axis = forward(q)
        return np.r_[10 * (tip - target), .15 * (axis + [0, 0, 1]), .004 * (q - seed)]
    result = least_squares(residual, seed, bounds=(
        [-2.6, 0, -2.96, -1.74, -1.22, -2.09],
        [2.6, 3.14, 0, 1.74, 1.22, 2.09]))
    if np.linalg.norm(forward(result.x)[0] - target) > .001:
        raise ValueError(target)
    return result.x.round(6).tolist()


slots = {}
moves = []
for step in config['sequences']['piper1']['steps']:
    if step['type'] != 'pick_place':
        continue
    for key in ('pick', 'place'):
        name = step[key]
        if name in slots:
            continue
        p = config['poses'][name]
        x, y, z = [p[k] for k in 'xyz']
        hover = config['offsets'][step[key + '_offset']]['z_offset']
        slots[name] = dict(x=x, y=y, z=z, hover=solve(x, y, z + hover), low=solve(x, y, z))
    moves.append([step['pick'], step['place']])
Path('public/lab/festival.json').write_text(json.dumps(dict(slots=slots, moves=moves)))
