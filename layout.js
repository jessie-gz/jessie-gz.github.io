// =========================================================================
// Nova POST. · 共享导航栏、全站搜索弹窗与页脚模块
// =========================================================================
import { SITE_CONFIG, getCategoryById } from "./data.js";
import { loadPosts } from "./posts-loader.js";

export function mountChrome({ activePage = "home", posts = null, articleTitle = "" } = {}) {
  let activePosts = Array.isArray(posts) ? posts : [];

  function computeCatCounts(list) {
    const map = new Map();
    list.forEach((p) => {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    });
    return map;
  }

  const catCounts = computeCatCounts(activePosts);

  // 1. 顶部固定导航栏
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="header-inner">
      <a href="./index.html" class="brand-logo" aria-label="${SITE_CONFIG.siteTitle}">
        <span class="brand-top">
          <span class="brand-cursive">${SITE_CONFIG.brandCursive}</span>
          <span class="brand-bold">${SITE_CONFIG.brandBold}<span class="brand-dot">${SITE_CONFIG.brandDot || "."}</span></span>
        </span>
        <span class="brand-sub">${SITE_CONFIG.brandSubtitle}</span>
      </a>

      <div class="header-center">
        <nav class="site-nav" aria-label="主导航">
          <a href="./index.html" class="nav-item ${activePage === "home" ? "active" : ""}">邮局</a>
          <div class="nav-dropdown-wrap" id="freq-dropdown">
            <button type="button" class="nav-item ${activePage === "category" ? "active" : ""}" aria-haspopup="true" aria-expanded="false">
              <span>频段</span>
              <span class="dropdown-caret">⌄</span>
            </button>
            <div class="nav-dropdown-menu" role="menu">
              ${SITE_CONFIG.categories.map((cat) => `
                <a href="./index.html?category=${encodeURIComponent(cat.id)}" class="dropdown-link" role="menuitem">
                  <span><span class="dropdown-dot" style="background:${cat.color}"></span>${cat.name}</span>
                  <span class="dropdown-count" data-cat-count="${cat.id}">${catCounts.get(cat.id) || 0}</span>
                </a>
              `).join("")}
            </div>
          </div>
          <a href="./guestbook.html" class="nav-item swap-link ${activePage === "guestbook" ? "active" : ""}" data-hover="留言"><span class="nav-text">信箱</span></a>
          <a href="./friends.html" class="nav-item swap-link ${activePage === "friends" ? "active" : ""}" data-hover="友人"><span class="nav-text">星图</span></a>
          <a href="./archive.html" class="nav-item swap-link ${activePage === "archive" ? "active" : ""}" data-hover="归档"><span class="nav-text">往期</span></a>
          <a href="./about.html" class="nav-item swap-link ${activePage === "about" ? "active" : ""}" data-hover="关于"><span class="nav-text">孤星</span></a>
        </nav>
        ${articleTitle ? `<div class="header-article-title" id="header-article-title">${articleTitle}</div>` : ""}
      </div>

      <div class="header-actions">
        <button type="button" class="icon-btn" id="open-search-btn" title="搜索信札 (/)" aria-label="搜索信札">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7.5"></circle>
            <line x1="20" y1="20" x2="16.4" y2="16.4"></line>
          </svg>
        </button>
        <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" title="打开菜单" aria-label="打开菜单">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="4" y1="7" x2="20" y2="7"></line>
            <line x1="4" y1="12" x2="20" y2="12"></line>
            <line x1="4" y1="17" x2="20" y2="17"></line>
          </svg>
        </button>
      </div>
    </div>
  `;

  // 2. 移动端下拉抽屉
  const mobileDrawer = document.createElement("div");
  mobileDrawer.className = "mobile-drawer";
  mobileDrawer.id = "mobile-drawer";
  mobileDrawer.innerHTML = `
    <a href="./index.html">邮局 · 首页</a>
    ${SITE_CONFIG.categories.map((c) => `<a href="./index.html?category=${encodeURIComponent(c.id)}">频段 · ${c.name}</a>`).join("")}
    <a href="./guestbook.html">信箱 · 留言</a>
    <a href="./friends.html">星图 · 友链</a>
    <a href="./archive.html">往期 · 归档</a>
    <a href="./about.html">关于 · 孤星</a>
  `;

  // 3. 全站即时搜索弹窗
  const searchBackdrop = document.createElement("div");
  searchBackdrop.className = "search-backdrop";
  searchBackdrop.id = "search-backdrop";
  searchBackdrop.innerHTML = `
    <div class="search-modal" role="dialog" aria-modal="true" aria-label="搜索信札">
      <div class="search-input-row">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2" stroke-linecap="round">
          <circle cx="11" cy="11" r="7.5"></circle>
          <line x1="20" y1="20" x2="16.4" y2="16.4"></line>
        </svg>
        <input type="text" class="search-input" id="global-search-input" placeholder="检索标题、摘要、频段或标签..." autocomplete="off" />
        <span class="search-esc">ESC</span>
      </div>
      <div class="search-results" id="global-search-results"></div>
    </div>
  `;

  // 4. 极简版权页脚（原版 END OF TRANSMISSION 分割线 + 左右布局 + 橙点 RSS SIGNAL）
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-transmission">
        <span class="footer-rule" aria-hidden="true"></span>
        <span class="footer-tagline">${SITE_CONFIG.footerTagline}</span>
        <span class="footer-rule" aria-hidden="true"></span>
      </div>
      <div class="footer-bottom-row">
        <div class="footer-copy">
          <span>${SITE_CONFIG.copyright}</span>
          <span class="footer-sep">·</span>
          <span>ALL RIGHTS RESERVED</span>
        </div>
        <div class="footer-right-links">
          <a href="./index.html?portal=1" class="footer-portal-replay" title="重温星轨入场页">✦ 重温星轨</a>
          <span class="footer-sep">·</span>
          <a href="./rss.xml" target="_blank" rel="noopener" class="footer-rss-signal">
            <span class="rss-dot" aria-hidden="true"></span>
            <span>RSS SIGNAL</span>
          </a>
        </div>
      </div>
    </div>
  `;

  // 5. 圆形滚动百分比进度环 Back-to-Top 按钮（原版红环百分比 + 悬停切换 ↑）
  const RING_CIRCUMFERENCE = 2 * Math.PI * 20; // r=20 -> ~125.66
  const backToTop = document.createElement("button");
  backToTop.type = "button";
  backToTop.className = "back-to-top-btn";
  backToTop.id = "back-to-top-btn";
  backToTop.title = "回到顶部";
  backToTop.setAttribute("aria-label", "回到顶部");
  backToTop.innerHTML = `
    <svg class="btt-ring" viewBox="0 0 46 46" aria-hidden="true">
      <circle class="btt-track" cx="23" cy="23" r="20"></circle>
      <circle class="btt-progress" id="btt-progress-circle" cx="23" cy="23" r="20"
        stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(2)}"
        stroke-dashoffset="${RING_CIRCUMFERENCE.toFixed(2)}"></circle>
    </svg>
    <span class="btt-pct" id="btt-pct-text">0%</span>
    <span class="btt-arrow" aria-hidden="true">↑</span>
  `;

  document.body.prepend(mobileDrawer);
  document.body.prepend(header);
  document.body.appendChild(footer);
  document.body.appendChild(backToTop);
  document.body.appendChild(searchBackdrop);

  // 滚动自动隐藏/上滑显示导航栏 + 文章标题形态切换 + 回到顶部按钮显隐
  let lastY = window.scrollY;
  let ticking = false;

  const updateScrollUI = () => {
    const y = window.scrollY;

    if (y <= 80) {
      header.classList.remove("is-scrolled", "is-hidden");
    } else {
      header.classList.add("is-scrolled");
      if (y > lastY && y > 200) {
        header.classList.add("is-hidden");
      } else if (y < lastY) {
        header.classList.remove("is-hidden");
      }
    }

    if (articleTitle) {
      const titleEl = document.querySelector(".article-title");
      if (titleEl) {
        header.classList.toggle("mode-article-title", titleEl.getBoundingClientRect().bottom < 80);
      }
    }

    const docScrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docScrollable > 0 ? Math.min(1, Math.max(0, y / docScrollable)) : 0;
    const pct = Math.round(ratio * 100);
    const ringCircle = document.getElementById("btt-progress-circle");
    const pctText = document.getElementById("btt-pct-text");
    if (ringCircle) {
      ringCircle.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
    }
    if (pctText) {
      pctText.textContent = `${pct}%`;
    }
    backToTop.classList.toggle("visible", y > 40);
    lastY = y;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 频段点击切换（兼容触屏）
  const freqWrap = document.getElementById("freq-dropdown");
  freqWrap.querySelector("button").addEventListener("click", (e) => {
    e.stopPropagation();
    freqWrap.classList.toggle("open");
  });
  document.addEventListener("click", () => freqWrap.classList.remove("open"));

  // 移动端菜单
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    mobileDrawer.classList.toggle("open");
  });

  // 搜索交互逻辑
  const searchInput = document.getElementById("global-search-input");
  const searchResults = document.getElementById("global-search-results");

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    const matched = !q
      ? activePosts.slice(0, 6)
      : activePosts.filter((p) => {
          const cat = getCategoryById(p.category);
          const hay = `${p.title} ${p.subtitle} ${cat.name} ${cat.en} ${(p.tags || []).join(" ")}`.toLowerCase();
          return hay.includes(q);
        });

    if (matched.length === 0) {
      searchResults.innerHTML = `<div class="search-empty">未检索到与「${query}」相关的信札</div>`;
      return;
    }

    searchResults.innerHTML = matched.map((p) => {
      const cat = getCategoryById(p.category);
      return `
        <a href="./post.html?slug=${encodeURIComponent(p.slug)}" class="search-item">
          <div>
            <div class="search-item-title">${p.title}</div>
            <div class="search-item-sub">${p.subtitle}</div>
          </div>
          <span style="font-family:var(--font-mono);font-size:11px;color:${p.accentColor || cat.color};white-space:nowrap;">${cat.name} · ${p.date}</span>
        </a>
      `;
    }).join("");
  }

  if (!posts) {
    loadPosts().then((loaded) => {
      activePosts = loaded;
      const counts = computeCatCounts(activePosts);
      header.querySelectorAll("[data-cat-count]").forEach((el) => {
        el.textContent = String(counts.get(el.dataset.catCount) || 0);
      });
      if (searchBackdrop.classList.contains("open")) {
        renderResults(searchInput.value);
      }
    });
  }

  function openSearch() {
    searchBackdrop.classList.add("open");
    renderResults(searchInput.value);
    setTimeout(() => searchInput.focus(), 30);
  }

  function closeSearch() {
    searchBackdrop.classList.remove("open");
  }

  document.getElementById("open-search-btn").addEventListener("click", openSearch);
  searchBackdrop.addEventListener("click", (e) => {
    if (e.target === searchBackdrop) closeSearch();
  });
  searchInput.addEventListener("input", (e) => renderResults(e.target.value));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && searchBackdrop.classList.contains("open")) {
      closeSearch();
    } else if (e.key === "/" && !searchBackdrop.classList.contains("open") && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      openSearch();
    }
  });
}
