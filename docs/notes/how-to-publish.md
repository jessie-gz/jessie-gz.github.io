# 如何更新博客与背后的原理

这篇笔记既是一份操作手册，也帮你记住每次更新博客时后台到底发生了什么。

## 一、日常发一篇新文章只需要 3 步

### 第 1 步：新建一篇 Markdown 文件

在 `docs/daily/` 目录下新建一个以日期命名的文件，例如 `docs/daily/2026-12-27.md`，写完内容保存。

想让它出现在左侧菜单里，打开 `docs/.vitepress/config.mjs`，在 `sidebar['/daily/']` 列表中加一行即可：

```js
{ text: '2026-12-27 今日学习标题', link: '/daily/2026-12-27' },
```

### 第 2 步：本地预览确认效果（可选）

在博客目录终端运行：

```bash
npm run docs:dev
```

打开浏览器访问终端给出的 `http://localhost:5173`，修改保存会实时热更新。

### 第 3 步：推送到 GitHub，自动上线

```bash
git add .
git commit -m "daily: 2026-12-27 学习记录"
git push
```

大约 **30~60 秒**后，刷新 **`https://jessie-gz.github.io/`** 就能看到最新文章！

---

## 二、为什么敲完 `git push` 网站就会自动更新？

- **`git add` / `git commit`**：把你刚写好的 Markdown 拍一张“版本快照”存在本地。
- **`git push`**：把快照上传到 GitHub 仓库 `jessie-gz/jessie-gz.github.io` 的 `main` 分支。
- **`.github/workflows/deploy.yml`（GitHub Actions）**：这是一个云端自动化机器人。它一旦看到 `main` 分支有新推送，就会自动启动一台临时的云端构建机，依次执行：
  1. 拉取你的最新代码
  2. 运行 `npm ci` 和 `npm run docs:build`，把所有 `.md` 编译成网页文件
  3. 把编译结果发布到 **GitHub Pages**，对外提供免费的全球 HTTPS 访问。

---

## 三、常用 Markdown 速查

| 效果 | 写法 |
| :--- | :--- |
| 二级标题 | `## 标题` |
| 加粗 | `**重点内容**` |
| 行内代码 | `` `命令或代码` `` |
| 引用 | `> 一段引用` |
| 无序列表 | `- 列表项` |
| 链接 | `[文字](https://example.com)` |
| 待办清单 | `- [ ] 未完成` / `- [x] 已完成` |
