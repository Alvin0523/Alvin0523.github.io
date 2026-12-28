---
title: One arm, two ways to sort a ball
category: Robot learning
project: vlash-piper
summary: The difference between giving PiPER a list of slots and teaching it from demonstrations.
---
At the HKUST AI Film Festival, the most important constraint turned out to be the width of the aisles. I’d mounted a PiPER arm on a Scout Mini for a mobile demonstration. The route was too narrow, so I moved the task onto a table.

## When the positions are known

On the table, every ball had a known starting slot. MoveIt 2 planned the motion to the slot, the gripper picked up the ball, and the arm transferred it to a known destination. Eight transfers restored the tray to its initial arrangement. The setup ran for more than eight hours.

That made the task repeatable. It also made the limits of the approach easy to see. The program depended on knowing where the balls would be.

## When the cameras matter

In a separate project, VLASH-PiPER, we deployed a fine-tuned π0.5 policy on a Jetson AGX Orin. The policy used overhead and wrist images alongside the state of the arm. Each prediction supplied a sequence of actions to the controller.

The distinction matters when watching a replay. A training episode shows the movement we recorded. To see what the policy did, open the policy trial and watch the two inference schedules side by side.
