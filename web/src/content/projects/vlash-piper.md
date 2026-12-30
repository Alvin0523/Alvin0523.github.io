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
report: https://github.com/Alvin0523/vlash-piper/blob/main/docs/report/report.pdf
media:
  - { file: vlash-workcell, caption: "PiPER arm workcell" }
  - { file: vlash-architecture, caption: "System architecture" }
---

### The problem

A vision-language-action policy is slow on an embedded GPU. If the arm waits for each prediction, it stops between motions. If it keeps moving, the next action is based on an old camera view.

### What we did

- Collected 100 teleoperated episodes and fine-tuned **π0.5** with LoRA for 50,000 steps on NSCC A100 compute.
- Trained one version with delay augmentation, so it learns to act on slightly old observations, and one without.
- Integrated Hugging Face **LeRobot** (v0.4.1) for PiPER control over CAN bus and ran both on a Jetson AGX Orin with a **30 Hz** arm controller.

### What we found

Each version ran 20 times on the real arm.

| Version | Task success | Grasp success | Task time |
|---|---|---|---|
| Asynchronous, delay-aware | **65%** | 70% | 52 s |
| Synchronous baseline | 5% | 20% | 153 s |

### Limits

The task was a single tabletop pick-and-place setup, tested in the same conditions as training. All 100 episodes were used for training, with no held-out validation split.
