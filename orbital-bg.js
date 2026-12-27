// =========================================================================
// Jessie BLOG. · 星屿邮局 — 同心星轨缓慢公转背景模块 (about.html & friends.html 共用)
// 1x 静谧开普勒公转 · 自动适配窗口尺寸 · 自动尊重 prefers-reduced-motion
// =========================================================================

const SVG_NS = "http://www.w3.org/2000/svg";

const ORBITS = [
  { id: "p1", r: 100, color: "#ff6f61", size: 6.5, speed: 0.16,  dir:  1, angle: -0.65, tailDeg: 34 },
  { id: "p2", r: 200, color: "#3ba69e", size: 8.5, speed: 0.11,  dir: -1, angle:  0.42, tailDeg: 30 },
  { id: "p3", r: 300, color: "#1e3a8a", size: 10,  speed: 0.078, dir:  1, angle:  2.35, tailDeg: 26 },
  { id: "p4", r: 400, color: "#b23a3a", size: 8,   speed: 0.056, dir:  1, angle: -2.20, tailDeg: 24 },
  { id: "p5", r: 500, color: "#142b42", size: 9,   speed: 0.042, dir: -1, angle:  0.85, tailDeg: 22 },
  { id: "p6", r: 600, color: "#3b6998", size: 11,  speed: 0.032, dir:  1, angle: -0.25, tailDeg: 20 }
];

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

export function mountOrbitalBg(containerSelector = ".star-bg-layer") {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const svg = createSvgEl("svg", {
    class: "orbital-svg",
    "aria-hidden": "true"
  });

  const defs = createSvgEl("defs");

  // 柔和星体辉光滤镜
  const glowFilter = createSvgEl("filter", {
    id: "orbital-planet-glow",
    x: "-80%",
    y: "-80%",
    width: "260%",
    height: "260%"
  });
  glowFilter.appendChild(createSvgEl("feGaussianBlur", { stdDeviation: "5", result: "blur" }));
  const merge = createSvgEl("feMerge");
  merge.appendChild(createSvgEl("feMergeNode", { in: "blur" }));
  merge.appendChild(createSvgEl("feMergeNode", { in: "SourceGraphic" }));
  glowFilter.appendChild(merge);
  defs.appendChild(glowFilter);

  // 轨道边缘径向柔和渐隐遮罩
  const maskGrad = createSvgEl("radialGradient", {
    id: "orbital-ring-fade",
    cx: "50%",
    cy: "30%",
    r: "65%"
  });
  maskGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "1" }));
  maskGrad.appendChild(createSvgEl("stop", { offset: "70%", "stop-color": "#ffffff", "stop-opacity": "0.85" }));
  maskGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": "#ffffff", "stop-opacity": "0.18" }));
  defs.appendChild(maskGrad);

  const ringMask = createSvgEl("mask", { id: "orbital-ring-mask" });
  ringMask.appendChild(createSvgEl("rect", { x: "0", y: "0", width: "100%", height: "100%", fill: "url(#orbital-ring-fade)" }));
  defs.appendChild(ringMask);

  const items = ORBITS.map((cfg) => {
    const grad = createSvgEl("linearGradient", {
      id: `orbital-grad-${cfg.id}`,
      gradientUnits: "userSpaceOnUse"
    });
    grad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": cfg.color, "stop-opacity": "0" }));
    grad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": cfg.color, "stop-opacity": "0.52" }));
    defs.appendChild(grad);
    return { ...cfg, gradEl: grad };
  });

  svg.appendChild(defs);

  const ringsGroup = createSvgEl("g", { mask: "url(#orbital-ring-mask)" });
  const trailsGroup = createSvgEl("g");
  const planetsGroup = createSvgEl("g");
  svg.appendChild(ringsGroup);
  svg.appendChild(trailsGroup);
  svg.appendChild(planetsGroup);

  items.forEach((o) => {
    o.ringEl = createSvgEl("circle", {
      r: o.r,
      fill: "none",
      stroke: "rgba(30, 58, 138, 0.13)",
      "stroke-width": "1.25"
    });
    ringsGroup.appendChild(o.ringEl);

    o.trailEl = createSvgEl("path", {
      fill: "none",
      stroke: `url(#orbital-grad-${o.id})`,
      "stroke-width": "2.2",
      "stroke-linecap": "round"
    });
    trailsGroup.appendChild(o.trailEl);

    o.haloEl = createSvgEl("circle", {
      r: o.size * 2.1,
      fill: o.color,
      opacity: "0.22",
      filter: "url(#orbital-planet-glow)"
    });
    o.coreEl = createSvgEl("circle", {
      r: o.size,
      fill: o.color,
      opacity: "0.86"
    });
    o.rimEl = createSvgEl("circle", {
      r: o.size * 0.42,
      fill: "#ffffff",
      opacity: "0.45"
    });
    planetsGroup.appendChild(o.haloEl);
    planetsGroup.appendChild(o.coreEl);
    planetsGroup.appendChild(o.rimEl);
  });

  container.appendChild(svg);

  let simTime = 0;
  let lastNow = performance.now();
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderFrame() {
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.3;

    for (const o of items) {
      o.ringEl.setAttribute("cx", cx.toFixed(1));
      o.ringEl.setAttribute("cy", cy.toFixed(1));

      const theta = o.angle + o.dir * o.speed * simTime;
      const px = cx + Math.cos(theta) * o.r;
      const py = cy + Math.sin(theta) * o.r;

      const tailRad = (o.tailDeg * Math.PI) / 180;
      const startTheta = theta - o.dir * tailRad;
      const sx = cx + Math.cos(startTheta) * o.r;
      const sy = cy + Math.sin(startTheta) * o.r;
      const sweepFlag = o.dir > 0 ? 1 : 0;

      o.trailEl.setAttribute(
        "d",
        `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${o.r} ${o.r} 0 0 ${sweepFlag} ${px.toFixed(1)} ${py.toFixed(1)}`
      );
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
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    simTime += dt;
    renderFrame();
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", renderFrame, { passive: true });
  renderFrame();
  if (!prefersReduced) {
    requestAnimationFrame(tick);
  }
}
