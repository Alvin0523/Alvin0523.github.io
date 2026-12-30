---
title: "Scout Mini and PiPER at HKUST"
summary: I built a mobile manipulator, then adapted the demo to a narrow festival space. A tabletop PiPER moved balls between slots for over eight hours at the HKUST AI Film Festival.
period: Feb 2026 – May 2026
start: 2026-02-04
context: Cheng Kar-Shun Robotics Institute (CKSRI), HKUST
team: Ray
tags: [ROS 2, MoveIt 2, Nav2, SLAM Toolbox, AgileX PiPER, Scout Mini]
github: https://github.com/Alvin0523/agx_arm_ros/tree/3c05081f55730363ee2f32638413bc13238452fa/ai_film
featured: true
media:
  - { file: festival, caption: "Live installation at the 2nd HKUST AI Film Festival" }
  - { file: piper-moveit, caption: "PiPER arm in RViz with MoveIt 2" }
---

### The mobile prototype

I mounted a six-axis PiPER arm on a raised platform above the Scout Mini. The plan was to follow a fixed route using Nav2, 2D LiDAR odometry and reflective markers for positioning. The aisles at the venue were too narrow for that route.

### The festival setup

We moved the arm to a table. Each transfer followed the same steps. MoveIt 2 planned the approach to a known slot, the gripper closed around a ball, and the arm lifted it, moved to the destination and released it. An Acconeer radar let the arm pause between transfers to gesture to visitors.

The sequence shown here uses the event configuration with a 3 × 3 tray. Eight transfers return the balls to their starting slots. The arm ran for more than eight hours at the festival.

In a separate project, [VLASH-PiPER](../vlash-piper/) used a learned π0.5 policy for tabletop manipulation.
