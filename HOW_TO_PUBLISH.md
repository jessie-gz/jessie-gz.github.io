# Jessie BLOG. · 星屿邮局 — 写作与发布指南（Markdown 版）

现在你只需要在 `posts/` 文件夹里新建 `.md` 文件并提交，网站会自动解析渲染并上线！

---

## 一、两步发布今晚的 Agent 学习笔记

### 第 1 步：在 `posts/` 目录下新建 `.md` 文件
例如创建 `posts/agent-notes-01.md`（也可以直接在 GitHub 网页端打开 `posts/` 点击 **Add file → Create new file**），在文件顶部写上 Frontmatter 头部信息，下面正常写 Markdown 即可：

```markdown
---
title: Agent 学习笔记 01：从 LLM 到自主智能体
dispatch: "002"
date: 2026-12-26
category: agent
excerpt: 拆解感知、规划、记忆与工具调用四个核心组件
cover: ./assets/bg-xingfeng.jpg
tags:
  - AI Agent
  - ReAct
  - 学习笔记
---

## 什么是 AI Agent

正文段落，支持 **加粗**、*斜体*、`行内代码` 以及 [链接](https://example.com)。

> 引用块以 `> ` 开头。

- 支持无序列表
- 支持有序列表（`1. `）

```python
# 支持带语言标签的代码块
def agent_loop(goal):
    return plan_and_act(goal)
```
```

- `category` 可选频段：`whispers`（呓语）、`resonance`（共鸣）、`fragments`（片言）、`drafts`（手稿）
- `cover` 可选：填写 `./assets/xxx.jpg`，或直接删掉这一行（会自动生成匹配的深空几何封面图）
- 正文里的 `##` 与 `###` 标题会自动生成右侧悬浮的 **📍 目录 · ROUTE** 航线目录

### 第 2 步：提交推送
- **在 GitHub 网页端提交**：保存 Commit 后，GitHub Actions（`.github/workflows/sync-posts.yml`）会自动更新 `posts/index.json` 并刷新线上站点 `https://jessie-gz.github.io/`！
- **在本地提交**：
  ```bash
  git add posts/
  git commit -m "post: agent notes 01"
  git push
  ```

---

## 二、本地预览

```bash
python3 -m http.server 8080
```

打开浏览器访问 `http://localhost:8080/index.html` 即可（如果本地新增了 `.md` 文件且还没推送，可以顺手把文件名加进 `posts/index.json` 里以便本地即时预览）。
