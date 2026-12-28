---
title: Ground autonomy on two robot platforms
summary: I moved a Jetson and RealSense perception stack from a TurtleBot3 Burger to a Waveshare tracked robot at HTX.
start: 2025-05-01
period: May – Dec 2025
context: Home Team Science and Technology Agency (HTX)
tags: [Nav2, Jetson, Isaac ROS, RealSense, Pixhawk, ArduPilot]
---

### TurtleBot3 Burger

I replaced the Raspberry Pi with a Jetson and swapped the top LiDAR for a RealSense D435i. Isaac ROS nvblox used depth frames to build a 3D map for Nav2 obstacle avoidance.

### Waveshare tracked robot

I moved the Jetson and camera to a tracked chassis and replaced its microcontroller with a Pixhawk 6C Mini. That let me reuse the mapping stack while changing the drive platform. The viewer uses [Waveshare’s UGV Beast model](https://github.com/waveshareteam/ugv_ws/tree/2680d2d543b35f26f304874c3f6c0d68af11d2e2/src/ugv_main/ugv_description) as a reference. The exact chassis revision is unconfirmed, and the electronics mounts are approximate.
