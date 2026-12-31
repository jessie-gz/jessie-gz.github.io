// =========================================================================
// Jessie BLOG. · 星屿邮局 — 共享数据配置
// 写新文章只需在下方 POSTS 数组最前面粘贴一段模板即可（自动更新首页、归档与搜索）
// =========================================================================

// 可选：零外链 SVG 封面生成器（也可以直接填写本地图片路径，如 "./assets/my-cover.jpg"）
export function makeArtCover({ bg1, bg2, accent, accent2, motif = "default", label = "", sublabel = "" }) {
  let shapes = "";
  if (motif === "agent-grid") {
    shapes = `
      <rect x="48" y="48" width="804" height="504" rx="6" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.35"/>
      <circle cx="290" cy="300" r="88" fill="none" stroke="${accent}" stroke-width="2" opacity="0.55"/>
      <circle cx="290" cy="300" r="34" fill="${accent}" opacity="0.85"/>
      <circle cx="590" cy="210" r="56" fill="none" stroke="${accent2}" stroke-width="2" opacity="0.6"/>
      <circle cx="590" cy="390" r="56" fill="none" stroke="${accent2}" stroke-width="2" opacity="0.6"/>
      <line x1="366" y1="274" x2="536" y2="222" stroke="${accent}" stroke-width="2" stroke-dasharray="6 6" opacity="0.6"/>
      <line x1="366" y1="326" x2="536" y2="378" stroke="${accent}" stroke-width="2" stroke-dasharray="6 6" opacity="0.6"/>
      <text x="86" y="132" font-family="monospace" font-size="24" font-weight="700" fill="${accent}" opacity="0.85">${label || "AGENT NOTES"}</text>
      <text x="86" y="168" font-family="sans-serif" font-size="20" fill="${accent2}" opacity="0.8">${sublabel || "PLAN · ACT · OBSERVE"}</text>
    `;
  } else {
    shapes = `
      <circle cx="450" cy="270" r="140" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="8 8" opacity="0.45"/>
      <circle cx="450" cy="270" r="78" fill="${accent}" opacity="0.5"/>
      <path d="M0 440 Q 225 380 450 430 T 900 410 L 900 600 L 0 600 Z" fill="#0f172a" opacity="0.65"/>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="900" height="600" fill="url(#g)"/>
      ${shapes}
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SITE_CONFIG = {
  brandCursive: "Jessie",
  brandBold: "BLOG",
  brandDot: ".",
  brandSubtitle: "星屿邮局",
  author: "Jessie",
  authorRole: "写信人 · 随笔、旅途感悟与学习记录",
  motto: "我要当长发文艺b",
  description: "我要当长发文艺b",
  siteTitle: "Jessie BLOG. · 星屿邮局",
  githubRepo: "jessie-gz/jessie-gz.github.io",
  footerTagline: "END OF TRANSMISSION",
  copyright: "© 2026 Jessie BLOG. 星屿邮局",
  categories: [
    { id: "whispers", name: "呓语", en: "WHISPERS", enWatermark: "WHISPERS", color: "#142b42", desc: "生活随笔、深夜杂谈与慢下来的思绪" },
    { id: "resonance", name: "共鸣", en: "RESONANCE", enWatermark: "RESONANCE", color: "#2c6e6a", desc: "旅途风物、书影音记与打动心弦的共鸣" },
    { id: "fragments", name: "片言", en: "FRAGMENTS", enWatermark: "FRAGMENTS", color: "#b56576", desc: "只言片语、奇思妙想与吉光片羽的短记" },
    { id: "drafts", name: "手稿", en: "DRAFTS", enWatermark: "DRAFTS", color: "#8c7a6b", desc: "学习记录、读书笔记与折腾实践的手稿" }
  ],
  about: {
    title: "关于星屿邮局",
    subtitle: "安放生活随笔、旅途感悟与学习记录的安静驿站",
    paragraphs: [
      "你好，我是 Jessie，欢迎来到我的个人小站「星屿邮局」。",
      "这里慢慢收纳着我的生活随笔、旅途中的风物与感悟，以及一路折腾和学习的点滴记录。",
      "我希望每一篇文章都像一封被认真写好、盖上邮戳寄出的信笺，有温润的纸墨触感，也有足够安静的留白，留住此刻真实的念头。"
    ],
    colophon: [
      { label: "写信人", value: "Jessie · 随笔、旅途与学习记录" },
      { label: "视觉美学", value: "温润档案米白 (#F2EFE9) × 汇文明朝与京华老宋 × 邮驿票根卡片" },
      { label: "技术架构", value: "纯静态 HTML / CSS / ES Modules，零构建门槛，直连 GitHub Pages" }
    ],
    links: [
      { label: "GitHub", url: "https://github.com" },
      { label: "Email", url: "mailto:hello@example.com" },
      { label: "往期通讯", url: "./archive.html" }
    ]
  }
};

// =========================================================================
// 文章列表（按时间倒序排列：最新发布的文章放在数组第 1 位，会自动成为首页拍立得头条）
// =========================================================================
/*
  ✨ 今晚写「DISPATCH NO.002 · Agent 学习笔记」时，直接复制下面这段粘贴到 POSTS 最前面即可：

  {
    slug: "agent-notes-01",
    dispatchNo: "002",
    title: "Agent 学习笔记 01：从 LLM 到自主智能体",
    subtitle: "拆解感知、规划、记忆与工具调用四个核心组件",
    date: "2026-12-26",
    category: "agent",        // 可选: "agent" | "arch" | "paper" | "night"
    accentColor: "#142b42",   // 燕尾缎带主题色
    wordCount: 1500,
    tags: ["AI Agent", "ReAct", "学习笔记"],
    cover: makeArtCover({     // 也可换成 "./assets/你的封面图.jpg"
      bg1: "#0f1c2e",
      bg2: "#1f3a52",
      accent: "#3ba69e",
      accent2: "#f2efe9",
      motif: "agent-grid",
      label: "DISPATCH NO.002",
      sublabel: "AGENT ARCHITECTURE"
    }),
    sections: [
      {
        id: "sec-1",
        heading: "什么是 AI Agent",
        paragraphs: [
          "正文段落……支持行内代码如 `ReAct`。",
          "> 引用块以 `> ` 开头。",
          "- 列表项以 `- ` 开头。",
          "```python\n# 支持三反引号代码块\ndef agent_loop(goal):\n    return plan_and_act(goal)\n```"
        ]
      }
    ]
  },
*/
export const POSTS = [
  {
    slug: "first-night",
    dispatchNo: "001",
    title: "夜行手记 · 第一夜",
    subtitle: "点亮星屿邮局的第一盏灯，从今晚开始系统记录我的 Agent 学习笔记",
    date: "2026-12-26",
    category: "night",
    accentColor: "#142b42",
    wordCount: 860,
    tags: ["开站手记", "AI Agent", "夜行随笔"],
    cover: "./assets/bg-xingfeng.jpg",
    sections: [
      {
        id: "sec-1",
        heading: "点亮第一盏灯",
        paragraphs: [
          "这是「Jessie BLOG. · 星屿邮局」寄出的第一封信，编号 `NO.001`。",
          "在信息流飞速刷新的时代，我想给自己留下一座安静、克制、带着纸墨触感的小站。没有复杂的框架负担，也没有喧闹的弹窗，只有温润的信纸、清晰的目录航线，以及一段段认真写下来的文字。",
          "> A longer road, a quieter self. 路还很长，先让自己静下来，把第一步走稳。"
        ]
      },
      {
        id: "sec-2",
        heading: "为什么从 Agent 学习笔记开始",
        paragraphs: [
          "AI Agent 正在把大语言模型从「对话窗口」推向真正能思考、规划、调用工具与协作的智能体系统。与其零散地收藏几十篇推文却转眼遗忘，不如用输出倒逼输入，把每一晚学到的核心概念与动手实验都整理成可回溯的信札。",
          "接下来我会围绕四个频段持续更新：",
          "- **Agent 笔记**：拆解 ReAct、Function Calling、Memory、Planning 与上下文工程",
          "- **系统与实践**：记录工作流编排、多智能体协同与真实代码实验",
          "- **论文精读**：提炼经典与前沿论文的核心思想与架构权衡",
          "- **夜行随笔**：安放学习之余的阶段性复盘与深夜思绪"
        ]
      },
      {
        id: "sec-3",
        heading: "今晚的起点",
        paragraphs: [
          "一个最简的 Agent 执行循环，其实和人持续学习的节奏非常相似——观察、思考、行动、再从反馈中修正方向：",
          "```python\n# First night · Agent 最小闭环备忘\nwhile not goal_reached:\n    thought = think(observation, memory)\n    action = choose_tool(thought)\n    observation = execute(action)\n    memory.record(thought, action, observation)\n```",
          "邮局已经就绪，印章已经沾好朱红。今晚，从 `NO.002` 的第一篇 Agent 学习笔记正式起笔。"
        ]
      }
    ]
  }
];

export function getCategoryById(id) {
  const aliases = {
    night: "whispers",
    agent: "drafts",
    arch: "drafts",
    paper: "resonance"
  };
  const resolved = aliases[id] || id;
  return SITE_CONFIG.categories.find((c) => c.id === resolved) || SITE_CONFIG.categories[0];
}

export function getPostBySlug(slug) {
  return POSTS.find((p) => p.slug === slug) || POSTS[0];
}

export function formatPostmarkDate(isoDate) {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const [y, m, d] = isoDate.split("-");
  const mIdx = Math.max(0, Math.min(11, Number(m) - 1));
  return {
    year: y,
    monthShort: months[mIdx],
    day: d,
    fullUpper: `${months[mIdx]} ${d}, ${y}`,
    stampTop: `${months[mIdx]} ${d}`
  };
}

// =========================================================================
// 友链（星图）配置：直接在此增删你的朋友站点即可
// =========================================================================
export const MY_FRIEND_CARD = {
  name: "Jessie BLOG. · 星屿邮局",
  url: "https://jessie-gz.github.io/",
  avatar: "https://jessie-gz.github.io/assets/avatar.jpg",
  desc: "我要当长发文艺b"
};

export const FRIENDS = [
  {
    name: "AkiDAY. 孤星邮局",
    url: "https://blog.akiday.com/",
    initial: "A",
    badge: "DESIGN INSPO",
    accentColor: "#142b42",
    desc: "本站邮局纸张与票根美学的灵感源泉，温暖克制的独立写作驿站。"
  },
  {
    name: "Lil'Log · Lilian Weng",
    url: "https://lilianweng.github.io/",
    initial: "L",
    badge: "AGENT",
    accentColor: "#2c6e6a",
    desc: "LLM Powered Autonomous Agents 等 AI Agent 领域必读长文博客。"
  },
  {
    name: "Anthropic Engineering",
    url: "https://www.anthropic.com/engineering",
    initial: "E",
    badge: "SYSTEMS",
    accentColor: "#8c7a6b",
    desc: "Building Effective Agents 与上下文工程、多智能体系统实践指南。"
  }
];

