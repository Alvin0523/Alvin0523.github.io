---
title: Where should a robot stop to read a sign?
category: ROS 2
project: mdp-ackermann-car
summary: In our first MDP task, reaching the right location was only half the problem.
---
A car can drive past every obstacle without seeing a single image clearly. In our first MDP task, each image card faced a particular direction. The car had to reach a pose where its camera could see the printed face.

## The last turn

With Ackermann steering, the car cannot turn on the spot. If it arrives at the right position with the wrong heading, it needs room to manoeuvre again. The planner has to consider the approach to the card as well as the distance to it.

We used Hybrid A* and Reeds–Shepp paths in our ROS 2 system. Our car read seven of eight images in 52 seconds. You can explore the geometry in the browser planner, which uses a simplified search with forward and reverse arcs.

## A different finish line

The second task was a race. The car followed directional arrows and returned to the carpark. Our eight-second run ranked first in that task. Reporting the two results separately makes clear what each one measured.
