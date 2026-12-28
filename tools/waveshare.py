"""Make an offline URDF asset from the Apache-2.0 Waveshare ugv_ws checkout.
Run python tools/waveshare.py /path/to/ugv_ws from the repository root.
"""
import sys
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(sys.argv[1])
model = root / 'src/ugv_main/ugv_description'
out = Path(__file__).resolve().parents[1] / 'web/public/models'
robot = ET.parse(model / 'urdf/ugv_beast.urdf').getroot()
robot.insert(0, ET.Comment('Adapted from Waveshare ugv_ws. Kept the running gear, removed stock sensors, changed mesh paths and finishes.'))
links = {'base_link','base_footprint','base_imu_link'}
links.update(j.find('child').get('link') for j in robot.findall('joint') if 'wheel' in j.get('name'))
license_data = (root/'LICENSE').read_bytes()
(out/'Waveshare-LICENSE.txt').write_bytes(license_data)
with ZipFile(out/'waveshare.zip', 'w', ZIP_DEFLATED) as dest:
    dest.writestr('LICENSE',license_data)
    for node in list(robot):
        if node.tag not in ('link','joint'):
            continue
        name = node.get('name') if node.tag=='link' else node.find('child').get('link')
        if name not in links:
            robot.remove(node)
            continue
        for mesh in node.findall('.//mesh'):
            path = mesh.get('filename').removeprefix('package://ugv_description/')
            mesh.set('filename',path)
            if path not in dest.namelist():
                dest.write(model/path,path)
        for color in node.findall('visual/material/color'):
            color.set('rgba','0.075 0.091 0.113 1' if name=='base_link' else '0.22 0.25 0.29 1')
    dest.writestr('ugv_beast.urdf', ET.tostring(robot,encoding='utf-8',xml_declaration=True))
