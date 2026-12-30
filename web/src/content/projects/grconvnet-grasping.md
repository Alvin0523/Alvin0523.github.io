---
title: Multi-Object Grasping with GR-ConvNet v2
summary: Picking up 10 different objects with a AIRBOT Play arm and a RealSense D435i, prototyped in MuJoCo before running on the real arm.
period: Feb 2026 – May 2026
start: 2026-02-03
context: HKUST ELEC4260 course competition
tags: [Grasping, GR-ConvNet, RGB-D, MuJoCo, Calibration]
github: https://github.com/Alvin0523/grconvnet
media:
  - { file: grasp-puck, caption: "Real-arm test with a puck" }
  - { file: grasp-box, caption: "Real-arm test with a box" }
  - { file: grasp-detection, caption: "Grasp detection in simulation" }
---

Course competition: pick up 10 different objects with a robot arm.

- Grasped 10 objects with an **AIRBOT Play** arm and RealSense D435i camera using **GR-ConvNet v2** trained on Jacquard V2.
- Camera-to-robot extrinsic calibration (PnP) and IK-based grasp execution.
- Prototyped the pipeline in **MuJoCo** (DISCOVERSE) before running it on the real arm.
