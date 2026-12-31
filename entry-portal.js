// =========================================================================
// Jessie BLOG. · 星屿邮局 — 全屏星轨入场门户 & 同心星轨隧道跃迁模块
// 仅在首次进入首页（或 ?portal=1）时展示，点击画面任意处加速跃迁进入邮局
// =========================================================================
import { SITE_CONFIG } from "./data.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const ORBITS = [
  { id: "ep1", rf: 0.32, color: "#ff6f61", size: 6.0, speed: 0.17,  dir:  1, angle: -0.62, baseTail: 34, label: "WHISPERS" },
  { id: "ep2", rf: 0.46, color: "#3ba69e", size: 7.5, speed: 0.12,  dir: -1, angle:  0.48, baseTail: 30, label: "RESONANCE" },
  { id: "ep3", rf: 0.60, color: "#1e3a8a", size: 9.0, speed: 0.084, dir:  1, angle:  2.32, baseTail: 26, label: "FRAGMENTS" },
  { id: "ep4", rf: 0.74, color: "#b23a3a", size: 7.5, speed: 0.060, dir:  1, angle: -2.18, baseTail: 24, label: "DRAFTS" },
  { id: "ep5", rf: 0.87, color: "#142b42", size: 8.5, speed: 0.044, dir: -1, angle:  0.92, baseTail: 22, label: "" },
  { id: "ep6", rf: 1.00, color: "#3b6998", size: 9.5, speed: 0.034, dir:  1, angle: -0.22, baseTail: 20, label: "" }
];

const TUNNEL_PALETTE = [
  "#1e3a8a", "#3ba69e", "#142b42", "#d9383a", "#1e3a8a",
  "#3b6998", "#142b42", "#b23a3a", "#3ba69e", "#1e3a8a"
];

function createSvgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function formatClock(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function initEntryPortal({ posts = [] } = {}) {
  const params = new URLSearchParams(window.location.search);
  const forcePortal = params.get("portal") === "1";
  const hasCategoryOrPage = Boolean(params.get("category") || params.get("page"));
  const alreadyEntered = sessionStorage.getItem("star_portal_entered") === "1";

  const shouldShow = !hasCategoryOrPage && (!alreadyEntered || forcePortal);
  if (!shouldShow) {
    document.documentElement.classList.remove("portal-pending");
    return;
  }

  document.documentElement.classList.add("portal-pending");

  const latest = posts[0] || { dispatchNo: "001", title: "夜行手记 · 第一夜" };

  // 1. 构建全屏门户 DOM
  const portal = document.createElement("div");
  portal.className = "entry-portal";
  portal.id = "entry-portal";
  portal.setAttribute("role", "button");
  portal.setAttribute("tabindex", "0");
  portal.setAttribute("aria-label", "轻触画面任意处，加速跃迁进入星屿邮局");

  portal.innerHTML = `
    <div class="portal-stage" id="portal-stage">
      <div class="portal-drafting-grid" aria-hidden="true"></div>
      <svg class="portal-orbit-svg" id="portal-orbit-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>
    </div>

    <svg class="portal-tunnel-svg" id="portal-tunnel-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>
    <div class="portal-warp-bloom" id="portal-warp-bloom" aria-hidden="true"></div>

    <!-- 居中无模糊主标题（与 about.html ABOUT / 孤星 同高度 30% 与同规格） -->
    <div class="portal-title-lockup" id="portal-title-lockup">
      <div class="portal-watermark-bg" aria-hidden="true">STAR ISLAND</div>
      <div class="portal-main-title">星屿邮局</div>
    </div>

    <!-- 左上角极简半透明档案馆信息卡 -->
    <div class="portal-lower-band" id="portal-lower-band">
      <div class="portal-station-strip">
        <div class="strip-col strip-identity">
          <img src="./assets/avatar.jpg" alt="${SITE_CONFIG.author}" class="strip-avatar" />
          <div class="strip-brand-meta">
            <div class="strip-brand-line">
              <span class="strip-cursive">${SITE_CONFIG.brandCursive}</span>
              <span class="strip-bold">${SITE_CONFIG.brandBold}<span style="color:var(--theme-red);">.</span></span>
            </div>
            <div class="strip-motto">「${SITE_CONFIG.motto || "我要当长发文艺b"}」</div>
          </div>
        </div>

        <div class="strip-col strip-telemetry">
          <div class="strip-status-row">
            <span class="signal-dot-inline" aria-hidden="true"></span>
            <span>接线中 · 轨道正常</span>
            <span class="strip-clock" id="portal-live-clock">${formatClock()}</span>
          </div>
          <div class="strip-latest">
            <span class="strip-latest-tag">最新信札</span>
            <span>NO.${latest.dispatchNo} ${latest.title}</span>
          </div>
        </div>

        <div class="strip-col strip-freqs">
          ${SITE_CONFIG.categories
            .map(
              (c) => `
            <span class="strip-freq-badge">
              <span class="strip-freq-dot" style="background:${c.color}"></span>
              <span>${c.name}</span>
            </span>
          `
            )
            .join("")}
        </div>
      </div>
    </div>

    <div class="portal-whisper-hint" id="portal-whisper-hint">— 轻触画面任意处 · 加速跃迁进入邮局 —</div>
  `;

  document.body.appendChild(portal);

  const stageEl = document.getElementById("portal-stage");
  const orbitSvg = document.getElementById("portal-orbit-svg");
  const tunnelSvg = document.getElementById("portal-tunnel-svg");
  const bloomEl = document.getElementById("portal-warp-bloom");
  const titleLockup = document.getElementById("portal-title-lockup");
  const lowerBand = document.getElementById("portal-lower-band");
  const whisperHint = document.getElementById("portal-whisper-hint");
  const clockEl = document.getElementById("portal-live-clock");

  // 2. 构建同心轨道、罗盘刻度、行星与微标签 SVG
  const defs = createSvgEl("defs");
  const glowFilter = createSvgEl("filter", { id: "ep-glow", x: "-90%", y: "-90%", width: "280%", height: "280%" });
  glowFilter.appendChild(createSvgEl("feGaussianBlur", { stdDeviation: "5", result: "blur" }));
  const merge = createSvgEl("feMerge");
  merge.appendChild(createSvgEl("feMergeNode", { in: "blur" }));
  merge.appendChild(createSvgEl("feMergeNode", { in: "SourceGraphic" }));
  glowFilter.appendChild(merge);
  defs.appendChild(glowFilter);

  const maskGrad = createSvgEl("radialGradient", { id: "ep-ring-fade", cx: "50%", cy: "42.5%", r: "65%" });
  maskGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "1" }));
  maskGrad.appendChild(createSvgEl("stop", { offset: "72%", "stop-color": "#ffffff", "stop-opacity": "0.85" }));
  maskGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": "#ffffff", "stop-opacity": "0.18" }));
  defs.appendChild(maskGrad);

  const ringMask = createSvgEl("mask", { id: "ep-ring-mask" });
  ringMask.appendChild(createSvgEl("rect", { x: "0", y: "0", width: "100%", height: "100%", fill: "url(#ep-ring-fade)" }));
  defs.appendChild(ringMask);

  const items = ORBITS.map((cfg) => {
    const grad = createSvgEl("linearGradient", { id: `ep-grad-${cfg.id}`, gradientUnits: "userSpaceOnUse" });
    grad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": cfg.color, "stop-opacity": "0" }));
    grad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": cfg.color, "stop-opacity": "0.58" }));
    defs.appendChild(grad);
    return { ...cfg, gradEl: grad };
  });
  orbitSvg.appendChild(defs);

  // 十字准星与四方位罗盘刻度
  const guideGroup = createSvgEl("g", { mask: "url(#ep-ring-mask)" });
  const crossH = createSvgEl("line", { stroke: "rgba(20, 43, 66, 0.08)", "stroke-width": "1", "stroke-dasharray": "4 6" });
  const crossV = createSvgEl("line", { stroke: "rgba(20, 43, 66, 0.08)", "stroke-width": "1", "stroke-dasharray": "4 6" });
  guideGroup.appendChild(crossH);
  guideGroup.appendChild(crossV);

  const CARDINALS = [
    { key: "N", txt: "N · 00°", anchor: "middle" },
    { key: "E", txt: "E · 90°", anchor: "start" },
    { key: "S", txt: "S · 180°", anchor: "middle" },
    { key: "W", txt: "W · 270°", anchor: "end" }
  ].map((c) => {
    const t = createSvgEl("text", {
      fill: "rgba(20, 43, 66, 0.36)",
      "font-family": "JetBrains Mono, monospace",
      "font-size": "9.5",
      "letter-spacing": "1.2",
      "text-anchor": c.anchor
    });
    t.textContent = c.txt;
    guideGroup.appendChild(t);
    return { ...c, el: t };
  });

  const ringsGroup = createSvgEl("g", { mask: "url(#ep-ring-mask)" });
  const trailsGroup = createSvgEl("g");
  const planetsGroup = createSvgEl("g");
  orbitSvg.appendChild(guideGroup);
  orbitSvg.appendChild(ringsGroup);
  orbitSvg.appendChild(trailsGroup);
  orbitSvg.appendChild(planetsGroup);

  // Subtle decorative outer atmospheric arc at 1.22 * maxPlanetR
  const outerAtmoRing = createSvgEl("circle", {
    r: 360,
    fill: "none",
    stroke: "rgba(30, 58, 138, 0.065)",
    "stroke-width": "1",
    "stroke-dasharray": "5 7"
  });
  ringsGroup.appendChild(outerAtmoRing);

  items.forEach((o) => {
    o.ringEl = createSvgEl("circle", { r: 100, fill: "none", stroke: "rgba(30, 58, 138, 0.13)", "stroke-width": "1.2" });
    ringsGroup.appendChild(o.ringEl);

    o.trailEl = createSvgEl("path", { fill: "none", stroke: `url(#ep-grad-${o.id})`, "stroke-width": "2.2", "stroke-linecap": "round" });
    trailsGroup.appendChild(o.trailEl);

    o.haloEl = createSvgEl("circle", { r: o.size * 2.15, fill: o.color, opacity: "0.22", filter: "url(#ep-glow)" });
    o.coreEl = createSvgEl("circle", { r: o.size, fill: o.color, opacity: "0.86" });
    o.rimEl = createSvgEl("circle", { r: o.size * 0.42, fill: "#ffffff", opacity: "0.45" });
    planetsGroup.appendChild(o.haloEl);
    planetsGroup.appendChild(o.coreEl);
    planetsGroup.appendChild(o.rimEl);

    if (o.label) {
      o.labelEl = createSvgEl("text", {
        fill: "rgba(20, 43, 66, 0.45)",
        "font-family": "JetBrains Mono, monospace",
        "font-size": "9",
        "letter-spacing": "1.4"
      });
      o.labelEl.textContent = o.label;
      planetsGroup.appendChild(o.labelEl);
    }
  });

  // 3. 同心星轨隧道层（10 圈细墨线 + 18 条柔和径向星迹）
  const TUNNEL_RINGS = TUNNEL_PALETTE.map((color, idx) => {
    const ring = createSvgEl("circle", {
      r: 12,
      fill: "none",
      stroke: color,
      "stroke-width": idx % 3 === 0 ? "1.6" : "1.1",
      "stroke-dasharray": idx % 2 === 1 ? "6 6" : "none",
      opacity: "0"
    });
    tunnelSvg.appendChild(ring);
    return { el: ring, offset: idx / TUNNEL_PALETTE.length };
  });

  const STREAKS = Array.from({ length: 18 }, (_, i) => {
    const ang = (i / 18) * Math.PI * 2 + (i % 2 ? 0.08 : -0.05);
    const color = i % 5 === 0 ? "#d9383a" : i % 3 === 0 ? "#3ba69e" : "#1e3a8a";
    const line = createSvgEl("line", { stroke: color, "stroke-width": "1.15", "stroke-linecap": "round", opacity: "0" });
    tunnelSvg.appendChild(line);
    return { el: line, ang, offset: (i * 0.17) % 1 };
  });

  // 4. 实时动画循环
  let simTime = 0;
  let speedMul = 1.0;
  let zoomScale = 1.0;
  let tailBoost = 1.0;
  let warping = false;
  let warpStart = 0;
  let rafId = 0;
  const WARP_DURATION = 1360;

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clockTimer = setInterval(() => {
    if (clockEl) clockEl.textContent = formatClock();
  }, 1000);

  function renderTunnel(cx, cy, intensity, phase) {
    const maxR = Math.hypot(window.innerWidth, window.innerHeight) * 0.95;
    for (const tr of TUNNEL_RINGS) {
      if (intensity <= 0.001) {
        tr.el.setAttribute("opacity", "0");
        continue;
      }
      const localT = (phase * 1.65 + tr.offset) % 1;
      const radius = 14 + Math.pow(localT, 2.35) * maxR;
      const alpha = Math.sin(localT * Math.PI) * 0.36 * intensity;
      tr.el.setAttribute("cx", cx.toFixed(1));
      tr.el.setAttribute("cy", cy.toFixed(1));
      tr.el.setAttribute("r", radius.toFixed(1));
      tr.el.setAttribute("opacity", alpha.toFixed(3));
    }

    for (const st of STREAKS) {
      if (intensity <= 0.001) {
        st.el.setAttribute("opacity", "0");
        continue;
      }
      const localT = (phase * 1.9 + st.offset) % 1;
      const r1 = 40 + Math.pow(localT, 2.1) * maxR * 0.85;
      const r2 = r1 + 36 + localT * 165;
      const alpha = Math.sin(localT * Math.PI) * 0.24 * intensity;
      st.el.setAttribute("x1", (cx + Math.cos(st.ang) * r1).toFixed(1));
      st.el.setAttribute("y1", (cy + Math.sin(st.ang) * r1).toFixed(1));
      st.el.setAttribute("x2", (cx + Math.cos(st.ang) * r2).toFixed(1));
      st.el.setAttribute("y2", (cy + Math.sin(st.ang) * r2).toFixed(1));
      st.el.setAttribute("opacity", alpha.toFixed(3));
    }
  }

  function renderFrame(tunnelIntensity = 0, tunnelPhase = 0) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.425;
    const maxPlanetR = Math.max(120, Math.min(w * 0.42, h * 0.365));

    crossH.setAttribute("x1", "0");
    crossH.setAttribute("y1", cy.toFixed(1));
    crossH.setAttribute("x2", w.toFixed(1));
    crossH.setAttribute("y2", cy.toFixed(1));
    crossV.setAttribute("x1", cx.toFixed(1));
    crossV.setAttribute("y1", "0");
    crossV.setAttribute("x2", cx.toFixed(1));
    crossV.setAttribute("y2", h.toFixed(1));

    outerAtmoRing.setAttribute("cx", cx.toFixed(1));
    outerAtmoRing.setAttribute("cy", cy.toFixed(1));
    outerAtmoRing.setAttribute("r", (maxPlanetR * 1.22).toFixed(1));

    for (const c of CARDINALS) {
      if (c.key === "N") {
        c.el.setAttribute("x", cx.toFixed(1));
        c.el.setAttribute("y", Math.max(22, cy - maxPlanetR - 14).toFixed(1));
      } else if (c.key === "S") {
        c.el.setAttribute("x", cx.toFixed(1));
        c.el.setAttribute("y", (cy + maxPlanetR + 18).toFixed(1));
      } else if (c.key === "E") {
        c.el.setAttribute("x", (cx + maxPlanetR + 16).toFixed(1));
        c.el.setAttribute("y", (cy + 3.5).toFixed(1));
      } else if (c.key === "W") {
        c.el.setAttribute("x", (cx - maxPlanetR - 16).toFixed(1));
        c.el.setAttribute("y", (cy + 3.5).toFixed(1));
      }
    }

    for (const o of items) {
      const r = o.rf * maxPlanetR;
      o.ringEl.setAttribute("cx", cx.toFixed(1));
      o.ringEl.setAttribute("cy", cy.toFixed(1));
      o.ringEl.setAttribute("r", r.toFixed(1));

      const theta = o.angle + o.dir * o.speed * simTime;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;

      const tailDeg = Math.min(155, o.baseTail * tailBoost);
      const tailRad = (tailDeg * Math.PI) / 180;
      const startTheta = theta - o.dir * tailRad;
      const sx = cx + Math.cos(startTheta) * r;
      const sy = cy + Math.sin(startTheta) * r;
      const sweepFlag = o.dir > 0 ? 1 : 0;

      o.trailEl.setAttribute(
        "d",
        `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweepFlag} ${px.toFixed(1)} ${py.toFixed(1)}`
      );
      o.trailEl.setAttribute("stroke-width", (2.2 + (tailBoost - 1) * 0.42).toFixed(2));
      o.gradEl.setAttribute("x1", sx.toFixed(1));
      o.gradEl.setAttribute("y1", sy.toFixed(1));
      o.gradEl.setAttribute("x2", px.toFixed(1));
      o.gradEl.setAttribute("y2", py.toFixed(1));

      o.haloEl.setAttribute("cx", px.toFixed(1));
      o.haloEl.setAttribute("cy", py.toFixed(1));
      o.coreEl.setAttribute("cx", px.toFixed(1));
      o.coreEl.setAttribute("cy", py.toFixed(1));
      o.rimEl.setAttribute("cx", (px - o.size * 0.28).toFixed(1));
      o.rimEl.setAttribute("cy", (py - o.size * 0.28).toFixed(1));

      if (o.labelEl) {
        o.labelEl.setAttribute("x", (px + o.size + 7).toFixed(1));
        o.labelEl.setAttribute("y", (py + 3).toFixed(1));
        o.labelEl.setAttribute("opacity", warping ? "0" : "1");
      }
    }

    stageEl.style.transform = `scale(${zoomScale.toFixed(4)})`;
    renderTunnel(cx, cy, tunnelIntensity, tunnelPhase);
  }

  function finishAndCleanup() {
    sessionStorage.setItem("star_portal_entered", "1");
    if (forcePortal) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("portal");
      window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    }
    clearInterval(clockTimer);
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    document.documentElement.classList.remove("portal-pending");
    portal.remove();
  }

  function triggerWarp() {
    if (warping) return;
    warping = true;

    if (prefersReduced) {
      portal.classList.add("fading-out");
      setTimeout(finishAndCleanup, 380);
      return;
    }

    warpStart = performance.now();
    titleLockup.classList.add("dissolving");
    lowerBand.classList.add("dissolving");
    whisperHint.classList.add("dissolving");
  }

  let lastNow = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;

    let tIntensity = 0;
    let tPhase = 0;

    if (warping) {
      const p = Math.min(1, (now - warpStart) / WARP_DURATION);
      speedMul = 1.0 + Math.pow(p, 2.6) * 21.0;
      zoomScale = 1.0 + Math.pow(p, 2.2) * 2.2;
      tailBoost = 1.0 + Math.pow(p, 1.45) * 4.5;
      tPhase = p;
      tIntensity = Math.sin(Math.min(1, p * 1.18) * Math.PI);

      if (p > 0.36) {
        const g = Math.min(1, (p - 0.36) / 0.48);
        bloomEl.style.opacity = (g * 0.98).toFixed(2);
        bloomEl.style.transform = `translate(-50%, -50%) scale(${(0.6 + g * 2.4).toFixed(2)})`;
      }

      if (p > 0.72) {
        portal.classList.add("fading-out");
      }

      if (p >= 1) {
        finishAndCleanup();
        return;
      }
    }

    if (!prefersReduced || warping) {
      simTime += dt * speedMul;
    }
    renderFrame(tIntensity, tPhase);
    rafId = requestAnimationFrame(tick);
  }

  function onResize() {
    renderFrame(0, 0);
  }

  portal.addEventListener("click", triggerWarp);
  portal.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerWarp();
    }
  });
  window.addEventListener("resize", onResize, { passive: true });

  renderFrame(0, 0);
  rafId = requestAnimationFrame(tick);
}
