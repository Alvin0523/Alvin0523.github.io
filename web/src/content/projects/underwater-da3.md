---
title: "Underwater DA3: LoRA Fine-Tuning for AUV Depth Estimation"
summary: Adapted Depth Anything 3 to underwater scenes with LoRA, cutting AbsRel error by 59% on the MIMIR-UW SeaFloor benchmark.
period: Feb 2026 – May 2026
start: 2026-02-05
team: Dana and Ray
context: HKUST COMP4471 Deep Learning in Computer Vision
tags: [Depth Estimation, LoRA, DINOv2, ROS 2, AUV]
github: https://github.com/Alvin0523/Depth-Anything-3-Underwater-Refinement
featured: true
report: https://github.com/Alvin0523/Depth-Anything-3-Underwater-Refinement/blob/main/report/main.pdf
media:
  - { file: da3-evaluation, caption: "Evaluating the fine-tuned model on underwater frames" }
  - { file: da3-localisation, caption: "AUV target localisation demo" }
---

### The problem

Depth Anything 3 learned mostly from images taken on land. Underwater, colour fades with distance and particles scatter light, so its depth estimates break down.

### What we did

- Added rank-8 **LoRA** to the DINOv2-L backbone and trained the depth head, about 9% of all parameters.
- Trained on 9,987 synthetic RGB-depth pairs from MIMIR-UW SeaFloor Algae on an NVIDIA A100, using a combined SILog and Sobel gradient loss.
- Corrected white balance and contrast before each image reaches the model.

### What we found

| Test | Model | AbsRel ↓ | δ < 1.25 ↑ |
|---|---|---|---|
| Unseen environment (SeaFloor, 14,828 frames) | Zero-shot DA3 | 0.774 | 0.9% |
| Unseen environment (SeaFloor, 14,828 frames) | Fine-tuned | **0.320** | **56.8%** |
| Training environment, validation split | Fine-tuned | 0.099 | 91.0% |

That is a **59% lower AbsRel error** on the unseen environment. The gap between 91.0% and 56.8% shows how much accuracy drops when the scene changes.

### Limits

Training and benchmark images are all synthetic, so real underwater accuracy is still unmeasured. In our AUV stack, the depth map is combined with YOLOv11-seg masks and SQ-UKF tracking to locate targets.
