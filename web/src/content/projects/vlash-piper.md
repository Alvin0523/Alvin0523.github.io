---
title: "VLASH-PiPER · Deploying π0.5 on Jetson"
summary: We used RealSense views of the table and the gripper to run a fine-tuned π0.5 policy on a Jetson AGX Orin. We compared synchronous and asynchronous inference with a 30 Hz arm controller.
period: Feb 2026 – May 2026
start: 2026-02-06
team: Ray
context: HKUST COMP4901D Embedded AI Systems
award: Best Project Runner-Up Award
tags: [VLA, π0.5, LeRobot, Jetson AGX Orin, AgileX Piper]
github: https://github.com/Alvin0523/vlash-piper
featured: true
---

- Fine-tuned a **π0.5 Vision-Language-Action (VLA)** policy and integrated Hugging Face **LeRobot** (v0.4.1) for AgileX PIPER 6-DOF arm control over CAN bus.
- Compared synchronous inference with VLASH action overlap. The **30 Hz** rate describes the controller, which consumes a sequence of commands from each policy prediction.
