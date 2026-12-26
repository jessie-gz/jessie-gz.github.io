#!/usr/bin/env node
// 自动扫描 posts/*.md，同步生成 posts/index.json 与 rss.xml（本地与 GitHub Actions 共用）
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, "posts");
const SITE_URL = "https://jessie-gz.github.io";

function unquote(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseFrontmatter(raw) {
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.+)$/);
    if (kv) data[kv[1].trim()] = unquote(kv[2]);
  }
  return data;
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const mdFiles = fs.existsSync(POSTS_DIR)
  ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md")).sort()
  : [];

// 1. 写入 posts/index.json
fs.writeFileSync(path.join(POSTS_DIR, "index.json"), JSON.stringify(mdFiles, null, 2) + "\n");

// 2. 解析文章元数据并生成 rss.xml
const items = mdFiles.map((file) => {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const fm = parseFrontmatter(raw);
  const slug = fm.slug || file.replace(/\.md$/i, "");
  const dateStr = fm.date || new Date().toISOString().slice(0, 10);
  const pubDate = new Date(`${dateStr}T00:00:00Z`).toUTCString();
  return {
    slug,
    title: fm.title || slug,
    excerpt: fm.excerpt || fm.subtitle || "",
    date: dateStr,
    dispatch: Number(fm.dispatch || 0),
    pubDate
  };
});

items.sort((a, b) => (a.date !== b.date ? b.date.localeCompare(a.date) : b.dispatch - a.dispatch));

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Jessie BLOG. · 星屿邮局</title>
    <link>${SITE_URL}/</link>
    <description>星屿邮局 · Agent 学习笔记与夜行手记</description>
    <language>zh-CN</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items
  .map(
    (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${SITE_URL}/post.html?slug=${encodeURIComponent(it.slug)}</link>
      <guid isPermaLink="true">${SITE_URL}/post.html?slug=${encodeURIComponent(it.slug)}</guid>
      <pubDate>${it.pubDate}</pubDate>
      <description>${escapeXml(it.excerpt)}</description>
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(ROOT, "rss.xml"), rssXml);
console.log(`Synced posts/index.json (${mdFiles.length} posts) and rss.xml`);
