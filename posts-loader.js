// =========================================================================
// Jessie BLOG. · 零依赖 Markdown + YAML Frontmatter 加载与解析引擎
// 自动读取 ./posts/index.json，并在 GitHub Pages 上自动探测 posts/ 新增 .md 文件
// =========================================================================
import { SITE_CONFIG, getCategoryById, makeArtCover } from "./data.js";

let cachedPostsPromise = null;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function unquote(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

// 解析 YAML Frontmatter（支持标量、行内数组 [a, b]、多行 - item 数组）
export function parseFrontmatter(rawText) {
  const normalized = rawText.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: normalized.trim() };
  }

  const yamlBlock = match[1];
  const body = match[2].trim();
  const data = {};
  const lines = yamlBlock.split("\n");
  let currentArrayKey = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (currentArrayKey && /^-\s+/.test(trimmed)) {
      data[currentArrayKey].push(unquote(trimmed.replace(/^-\s+/, "")));
      continue;
    }

    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (kv) {
      const key = kv[1].trim();
      const val = kv[2].trim();
      if (!val) {
        data[key] = [];
        currentArrayKey = key;
      } else if (val.startsWith("[") && val.endsWith("]")) {
        data[key] = val
          .slice(1, -1)
          .split(",")
          .map((item) => unquote(item))
          .filter(Boolean);
        currentArrayKey = null;
      } else {
        data[key] = unquote(val);
        currentArrayKey = null;
      }
    }
  }

  return { data, body };
}

// 统计中文字数 + 英文词数
function countWords(text) {
  const clean = text.replace(/```[\s\S]*?```/g, " ").replace(/[#>*`_\-\[\]()]/g, " ");
  const cjk = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (clean.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, cjk + latin);
}

// 行内 Markdown 解析（行内代码、图片、链接、加粗、斜体）
function parseInline(raw) {
  const codeSlots = [];
  let text = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSlots.length;
    codeSlots.push(`<code>${code}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  text = text
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const isExt = /^https?:\/\//i.test(url);
      return `<a href="${url}"${isExt ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  return text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSlots[Number(i)]);
}

// 完整 Markdown 块级渲染（同时提取 ## / ### 标题供 Route TOC 使用）
export function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  const headings = [];

  let i = 0;
  let headingCounter = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. 围栏代码块 ```lang
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "code";
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      html.push(`<pre data-lang="${escapeHtml(lang)}"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    // 2. 分割线
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      html.push("<hr />");
      i++;
      continue;
    }

    // 3. 标题 (# / ## / ### / ####)
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = Math.min(4, Math.max(2, hMatch[1].length));
      const rawTitle = hMatch[2].trim();
      headingCounter++;
      const id = `sec-${headingCounter}`;
      if (level === 2 || level === 3) {
        headings.push({ id, text: rawTitle.replace(/[*`]/g, ""), level });
      }
      html.push(`<h${level} id="${id}">${parseInline(rawTitle)}</h${level}>`);
      i++;
      continue;
    }

    // 4. 引用块 >
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      html.push(`<blockquote>${parseInline(quoteLines.join(" "))}</blockquote>`);
      continue;
    }

    // 5. 无序列表 - / *
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(`<li>${parseInline(lines[i].trim().replace(/^[-*+]\s+/, ""))}</li>`);
        i++;
      }
      html.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // 6. 有序列表 1.
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${parseInline(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      html.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // 7. 独立图片行
    const imgOnly = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgOnly) {
      const alt = escapeHtml(imgOnly[1]);
      const src = escapeHtml(imgOnly[2]);
      html.push(
        `<figure class="prose-figure"><img src="${src}" alt="${alt}" loading="lazy" />${
          alt ? `<figcaption>${alt}</figcaption>` : ""
        }</figure>`
      );
      i++;
      continue;
    }

    // 8. 普通段落（合并连续非空行）
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${parseInline(paraLines.join(" "))}</p>`);
  }

  return { html: html.join("\n"), headings };
}

async function discoverPostFiles() {
  const fileSet = new Set();

  // 1. 优先读取静态索引 ./posts/index.json
  try {
    const res = await fetch("./posts/index.json", { cache: "no-store" });
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) {
        list.forEach((name) => {
          if (typeof name === "string" && name.endsWith(".md")) fileSet.add(name);
        });
      }
    }
  } catch {
    // ignore
  }

  // 2. 在 GitHub Pages 上静默合并 GitHub API 的 posts/ 目录（即使未更新 index.json 也能自动发现新 .md）
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".github.io")) {
    const repo = SITE_CONFIG.githubRepo || "jessie-gz/jessie-gz.github.io";
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const apiRes = await fetch(`https://api.github.com/repos/${repo}/contents/posts`, {
        signal: controller.signal,
        headers: { Accept: "application/vnd.github.v3+json" }
      });
      clearTimeout(timer);
      if (apiRes.ok) {
        const items = await apiRes.json();
        if (Array.isArray(items)) {
          items.forEach((item) => {
            if (item && item.type === "file" && typeof item.name === "string" && item.name.endsWith(".md")) {
              fileSet.add(item.name);
            }
          });
        }
      }
    } catch {
      // 静默降级到 index.json
    }
  }

  return Array.from(fileSet);
}

async function fetchAndParsePost(filename, fallbackIdx) {
  const res = await fetch(`./posts/${encodeURIComponent(filename)}`, { cache: "no-store" });
  if (!res.ok) return null;
  const raw = await res.text();
  const { data, body } = parseFrontmatter(raw);
  const { html, headings } = renderMarkdown(body);

  const slug = data.slug || filename.replace(/\.md$/i, "");
  const cat = getCategoryById(data.category || "agent");
  const dispatchRaw = data.dispatch || String(fallbackIdx + 1).padStart(3, "0");
  const dispatchNo = String(dispatchRaw).padStart(3, "0");
  const date = data.date || new Date().toISOString().slice(0, 10);

  const defaultCover = makeArtCover({
    bg1: "#0f1c2e",
    bg2: "#1f3a52",
    accent: "#3ba69e",
    accent2: "#f2efe9",
    motif: "agent-grid",
    label: `DISPATCH NO.${dispatchNo}`,
    sublabel: cat.en
  });

  return {
    slug,
    filename,
    dispatchNo,
    title: data.title || slug,
    subtitle: data.excerpt || data.subtitle || "",
    date,
    category: cat.id,
    accentColor: data.accentColor || cat.color,
    wordCount: data.wordCount ? Number(data.wordCount) : countWords(body),
    tags: Array.isArray(data.tags) ? data.tags : [],
    cover: data.cover || defaultCover,
    html,
    headings
  };
}

export function loadPosts() {
  if (!cachedPostsPromise) {
    cachedPostsPromise = (async () => {
      const files = await discoverPostFiles();
      const loaded = await Promise.all(files.map((f, idx) => fetchAndParsePost(f, idx)));
      const posts = loaded.filter(Boolean);
      // 按日期降序，同日按 dispatch 编号降序
      posts.sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return Number(b.dispatchNo) - Number(a.dispatchNo);
      });
      return posts;
    })();
  }
  return cachedPostsPromise;
}
