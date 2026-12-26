---
title: 夜行手记 · 第一夜
dispatch: "001"
date: 2026-12-26
category: night
excerpt: 点亮星屿邮局的第一盏灯，从今晚开始系统记录我的 Agent 学习笔记
cover: ./assets/bg-xingfeng.jpg
tags:
  - 开站手记
  - AI Agent
  - 夜行随笔
---

## 点亮第一盏灯

这是「Jessie BLOG. · 星屿邮局」寄出的第一封信，编号 `NO.001`。

在信息流飞速刷新的时代，我想给自己留下一座安静、克制、带着纸墨触感的小站。没有复杂的框架负担，也没有喧闹的弹窗，只有温润的信纸、清晰的目录航线，以及一段段认真写下来的文字。

> A longer road, a quieter self. 路还很长，先让自己静下来，把第一步走稳。

## 为什么从 Agent 学习笔记开始

AI Agent 正在把大语言模型从「对话窗口」推向真正能思考、规划、调用工具与协作的智能体系统。与其零散地收藏几十篇推文却转眼遗忘，不如用输出倒逼输入，把每一晚学到的核心概念与动手实验都整理成可回溯的信札。

接下来我会围绕四个频段持续更新：

- **Agent 笔记**：拆解 ReAct、Function Calling、Memory、Planning 与上下文工程
- **系统与实践**：记录工作流编排、多智能体协同与真实代码实验
- **论文精读**：提炼经典与前沿论文的核心思想与架构权衡
- **夜行随笔**：安放学习之余的阶段性复盘与深夜思绪

## 今晚的起点

一个最简的 Agent 执行循环，其实和人持续学习的节奏非常相似——观察、思考、行动、再从反馈中修正方向：

```python
# First night · Agent 最小闭环备忘
while not goal_reached:
    thought = think(observation, memory)
    action = choose_tool(thought)
    observation = execute(action)
    memory.record(thought, action, observation)
```

邮局已经就绪，印章已经沾好朱红。今晚，从 `posts/` 里的下一篇 `.md` Agent 学习笔记正式起笔。
