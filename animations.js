/**
 * Motion layer for the portfolio.
 *  - Lenis smooth wheel scrolling on desktop, native momentum scrolling on touch
 *  - 3D entrance animations (Web Animations API + IntersectionObserver)
 *  - A dependency-free 3D point cloud that morphs between AI, ML and Data Science
 *
 * Everything per-frame runs in ONE requestAnimationFrame loop, the canvas is only
 * drawn while visible, and detail drops automatically on slower devices.
 */
(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  /* ---------------------------------------------------------------- *
   * Header height: keeps the sticky stage and anchor offsets correct
   * ---------------------------------------------------------------- */
  const headerInner = $('.header-inner');
  const syncHeader = () => {
    document.documentElement.style.setProperty('--header-h', `${headerInner.offsetHeight + 1}px`);
  };
  syncHeader();
  addEventListener('resize', syncHeader);

  /* ---------------------------------------------------------------- *
   * Smooth scrolling and in-page links
   * ---------------------------------------------------------------- */
  const lenis = !reduceMotion && finePointer && window.Lenis
    ? new window.Lenis({ lerp: 0.11, prevent: (node) => node.matches('dialog, textarea') })
    : null;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || link.classList.contains('skip-link')) return;
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();

    const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = id === 'top' || id === 'hero'
      ? 0
      : target.getBoundingClientRect().top + scrollY - offset;
    if (lenis) lenis.scrollTo(top, { duration: 1.2 });
    else scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });

    history.pushState(null, '', `#${id}`);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.style.outline = 'none';
    target.focus({ preventScroll: true });
  });

  /* ---------------------------------------------------------------- *
   * Entrance animations
   * ---------------------------------------------------------------- */
  function splitWords(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const inners = [];
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) {
          frag.append(part);
          return;
        }
        const word = document.createElement('span');
        const inner = document.createElement('span');
        word.className = 'split-word';
        inner.className = 'split-inner';
        inner.textContent = part;
        word.append(inner);
        frag.append(word);
        inners.push(inner);
      });
      node.replaceWith(frag);
    });
    return inners;
  }

  // Starting pose for each kind of element, so sections do not all move the same way
  function entranceFrom(el) {
    if (el.matches('.project-card, .skill-group, .recognition-card, .contact-feature-card')) {
      const side = [...el.parentElement.children].indexOf(el) % 2 ? 1 : -1;
      return `perspective(1100px) translate3d(${side * 36}px, 80px, 0) rotateX(-12deg) rotateY(${side * -9}deg) scale(0.93)`;
    }
    if (el.matches('.archive-row, .article-item')) {
      return 'perspective(1100px) translate3d(-44px, 18px, 0) rotateX(0deg) rotateY(6deg) scale(1)';
    }
    if (el.matches('.ledger-item')) {
      return 'perspective(1100px) translate3d(44px, 18px, 0) rotateX(0deg) rotateY(-6deg) scale(1)';
    }
    if (el.matches('.research-card, .research-form-panel, .contact-form-panel, .portrait-wrapper')) {
      return 'perspective(1100px) translate3d(0, 90px, 0) rotateX(-6deg) rotateY(0deg) scale(0.94)';
    }
    return 'perspective(1100px) translate3d(0, 40px, 0) rotateX(0deg) rotateY(0deg) scale(1)';
  }

  function setupReveals() {
    const cards = $$([
      '.name-block .hero-identity', '.portrait-wrapper', '.hero-summary', '.hero-actions', '.hero-social',
      '.articles-subtext', '.article-item', '.editorial-disclaimer', '.archive-row', '.section-subtext',
      '.project-card', '.projects-cta-row', '.rs-card', '.research-card', '.research-form-panel',
      '.about-bio-text p', '.about-actions-row', '.ledger-item', '.recognition-card', '.skill-group',
      '.contact-hero-subtitle', '.contact-feature-card', '.contact-action-bar',
      '.contact-availability-box', '.contact-form-panel',
    ].join(','));
    const headings = $$('.hero-name, .section-heading, .about-title, .contact-hero-title');
    const words = new Map(headings.map((h) => [h, splitWords(h)]));

    const show = (entries) => {
      const visible = entries.filter((e) => e.isIntersecting);
      visible.forEach(({ target }, i) => {
        observer.unobserve(target);
        target.classList.remove('will-reveal');

        if (words.has(target)) {
          words.get(target).forEach((inner, n) => inner.animate(
            [{ transform: 'translateY(105%) rotateX(-80deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
            { duration: 1000, delay: n * 70, easing: EASE, fill: 'backwards' },
          ));
          return;
        }
        target.animate(
          [
            { opacity: 0, transform: entranceFrom(target) },
            { opacity: 1, transform: 'perspective(1100px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)' },
          ],
          { duration: 1200, delay: Math.min(i, 6) * 90, easing: EASE, fill: 'backwards' },
        );
      });
    };

    const observer = new IntersectionObserver(show, { rootMargin: '0px 0px -8% 0px' });
    [...cards, ...headings].forEach((el) => {
      el.classList.add('will-reveal');
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------------- *
   * Hover: glass highlight that follows the mouse, plus a slight 3D tilt.
   * The look is in animations.css; this only supplies the pointer position.
   * ---------------------------------------------------------------- */
  const GLASS = '.project-card, .skill-group, .contact-feature-card, .recognition-card, .article-item, .archive-row, .ledger-item, .research-card';
  const TILT = '.project-card, .skill-group, .contact-feature-card, .portrait-frame';

  function setupHover() {
    $$(`${GLASS}, .portrait-frame`).forEach((el) => {
      const tilts = el.matches(TILT);
      let rect = null;
      let queued = false;
      let x = 0;
      let y = 0;
      el.addEventListener('pointerenter', () => { rect = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', (e) => {
        x = e.clientX;
        y = e.clientY;
        if (queued || !rect) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (!rect) return;
          const px = clamp((x - rect.left) / rect.width, 0, 1);
          const py = clamp((y - rect.top) / rect.height, 0, 1);
          el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          if (tilts) el.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * 6).toFixed(2)}deg) rotateY(${((px - 0.5) * 6).toFixed(2)}deg)`;
        });
      });
      el.addEventListener('pointerleave', () => {
        rect = null;
        el.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------------- *
   * 3D point cloud: 0 = AI (neural sphere), 1 = ML (layered network),
   * 2 = Data Science (moving data surface)
   * ---------------------------------------------------------------- */
  function buildShapes(count) {
    const sphere = new Float32Array(count * 3);
    const layers = new Float32Array(count * 3);
    const surface = new Float32Array(count * 3);

    const golden = Math.PI * (3 - Math.sqrt(5));
    const LAYERS = 5;
    const NODES = 9; // a 3 x 3 grid of neurons per layer
    const perLayer = Math.ceil(count / LAYERS);
    const side = Math.ceil(Math.sqrt(count));

    for (let i = 0; i < count; i++) {
      const k = i * 3;

      const y = 1 - (2 * (i + 0.5)) / count;
      const r = Math.sqrt(1 - y * y);
      sphere[k] = Math.cos(golden * i) * r;
      sphere[k + 1] = y;
      sphere[k + 2] = Math.sin(golden * i) * r;

      const layer = Math.floor(i / perLayer);
      const n = i % perLayer;
      const node = n % NODES;
      const puff = n < NODES ? 0 : 0.04; // extra points form a small cluster round each node
      layers[k] = (layer / (LAYERS - 1) - 0.5) * 1.9 + Math.cos(golden * n) * puff;
      layers[k + 1] = (node % 3 - 1) * 0.6 + Math.sin(golden * n) * puff;
      layers[k + 2] = (Math.floor(node / 3) - 1) * 0.26 + Math.cos(golden * n * 2) * puff;

      surface[k] = ((i % side) / (side - 1) - 0.5) * 2.3;
      surface[k + 1] = 0; // height is animated while drawing
      surface[k + 2] = (Math.floor(i / side) / (side - 1) - 0.5) * 2.3;
    }

    // Sphere: join each point to its nearest later neighbours
    const sphereEdges = [];
    for (let i = 0; i < count; i++) {
      const near = [];
      for (let j = i + 1; j < Math.min(count, i + 60); j++) {
        const dx = sphere[i * 3] - sphere[j * 3];
        const dy = sphere[i * 3 + 1] - sphere[j * 3 + 1];
        const dz = sphere[i * 3 + 2] - sphere[j * 3 + 2];
        near.push([dx * dx + dy * dy + dz * dz, j]);
      }
      near.sort((a, b) => a[0] - b[0]).slice(0, 2).forEach(([, j]) => sphereEdges.push(i, j));
    }

    // Layers: feed-forward links to the next layer
    const layerEdges = [];
    for (let layer = 0; layer < LAYERS - 1; layer++) {
      for (let a = 0; a < NODES; a++) {
        for (let b = 0; b < NODES; b++) layerEdges.push(layer * perLayer + a, (layer + 1) * perLayer + b);
      }
    }

    // Surface: grid lines
    const surfaceEdges = [];
    for (let i = 0; i < count; i++) {
      if (i % side < side - 1 && i + 1 < count) surfaceEdges.push(i, i + 1);
      if (i + side < count) surfaceEdges.push(i, i + side);
    }

    return { points: [sphere, layers, surface], edges: [sphereEdges, layerEdges, surfaceEdges] };
  }

  class PointCloud {
    constructor(canvas, { count, scale }) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.count = count;
      this.scale = scale;
      this.maxDpr = 2;
      this.morph = 0;
      this.targetMorph = 0;
      this.tiltX = 0;
      this.tiltY = 0;
      this.visible = false;
      this.rebuild();
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(canvas);
      this.resize();
    }

    rebuild() {
      this.shapes = buildShapes(this.count);
      this.px = new Float32Array(this.count);
      this.py = new Float32Array(this.count);
      this.pz = new Float32Array(this.count);
    }

    lowerDetail() {
      this.maxDpr = 1;
      this.count = Math.round(this.count * 0.55);
      this.rebuild();
      this.resize();
    }

    resize() {
      const { clientWidth: w, clientHeight: h } = this.canvas;
      if (!w || !h) return;
      this.dpr = Math.min(devicePixelRatio || 1, this.maxDpr);
      this.w = w;
      this.h = h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.draw(this.lastTime || 0);
    }

    draw(time) {
      if (!this.w) return;
      this.lastTime = time;
      const { ctx, count, px, py, pz, w, h } = this;
      const { points, edges } = this.shapes;
      const t = time / 1000;

      this.morph += (this.targetMorph - this.morph) * 0.09;
      const from = clamp(Math.floor(this.morph), 0, 1);
      const raw = clamp(this.morph - from, 0, 1);
      const mix = raw * raw * (3 - 2 * raw);
      const A = points[from];
      const B = points[from + 1];

      // The network sways instead of spinning, so its layers stay readable
      const layered = from === 0 ? mix : 1 - mix;
      const spin = (t * 0.16) % (Math.PI * 2);
      const angle = spin * (1 - layered) + (0.35 + 0.3 * Math.sin(t * 0.35)) * layered + this.tiltY * (1 - layered * 0.8);
      const pitch = 0.42 - layered * 0.24 + this.tiltX;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const size = Math.min(w, h) * this.scale;
      const cx = w * 0.5;
      const cy = h * 0.47;
      const surfaceWeight = from === 1 ? mix : 0;

      for (let i = 0; i < count; i++) {
        const k = i * 3;
        const x = A[k] + (B[k] - A[k]) * mix;
        let y = A[k + 1] + (B[k + 1] - A[k + 1]) * mix;
        const z = A[k + 2] + (B[k + 2] - A[k + 2]) * mix;
        if (surfaceWeight) {
          y += surfaceWeight * 0.24 * (Math.sin(x * 2.8 + t * 1.1) + Math.cos(z * 3.1 + t * 0.8));
        }
        const rx = x * ca - z * sa;
        const rz = x * sa + z * ca;
        const ry = y * cp - rz * sp;
        const depth = y * sp + rz * cp;
        const p = 3.2 / (3.2 + depth);
        px[i] = cx + rx * size * p;
        py[i] = cy + ry * size * p;
        pz[i] = p;
      }

      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Links: one path per shape keeps this to at most two strokes per frame
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = '#F5F5F5';
      [[from, 1 - mix], [from + 1, mix]].forEach(([shape, weight]) => {
        if (weight < 0.03) return;
        const list = edges[shape];
        ctx.globalAlpha = weight * weight * 0.2;
        ctx.beginPath();
        for (let e = 0; e < list.length; e += 2) {
          ctx.moveTo(px[list[e]], py[list[e]]);
          ctx.lineTo(px[list[e + 1]], py[list[e + 1]]);
        }
        ctx.stroke();
      });

      // Points: three depth bands, nearer is larger and brighter
      ctx.fillStyle = '#F5F5F5';
      for (let band = 0; band < 3; band++) {
        ctx.globalAlpha = 0.3 + band * 0.3;
        for (let i = 0; i < count; i++) {
          const b = pz[i] < 0.88 ? 0 : pz[i] < 1.1 ? 1 : 2;
          if (b !== band) continue;
          const s = 1.1 + band * 0.75;
          ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
        }
      }

      // Green signals travelling along the links
      const active = edges[Math.round(this.morph)];
      ctx.fillStyle = '#00C950';
      ctx.globalAlpha = 1;
      for (let n = 0; n < 16; n++) {
        const phase = t * 0.55 + n * 0.37;
        const hop = Math.floor(phase);
        const f = phase - hop;
        const e = ((n * 97 + hop * 53) % (active.length / 2)) * 2;
        const a = active[e];
        const b = active[e + 1];
        ctx.beginPath();
        ctx.arc(px[a] + (px[b] - px[a]) * f, py[a] + (py[b] - py[a]) * f, 2.4 * Math.sin(f * Math.PI), 0, 6.284);
        ctx.fill();
      }
    }
  }

  /* ---------------------------------------------------------------- *
   * Start-up
   * ---------------------------------------------------------------- */
  const small = innerWidth < 768;
  const stageCloud = new PointCloud($('#research-canvas'), { count: small ? 280 : 480, scale: 0.36 });

  const panels = $$('.rs-panel');
  const steps = $$('.rs-step');
  const stage = $('.rs-stage');
  let activeStep = 0;

  // Which topic is being read, as a continuous value from 0 to 2
  function updateResearch() {
    const stacked = innerWidth <= 1024;
    const line = stacked ? (stage.getBoundingClientRect().bottom + innerHeight) / 2 : innerHeight / 2;
    const centres = panels.map((p) => {
      const r = p.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    let value = 0;
    for (let i = 0; i < centres.length - 1; i++) {
      value += clamp((line - centres[i]) / (centres[i + 1] - centres[i]), 0, 1);
    }
    stageCloud.targetMorph = value;
    const step = Math.round(value);
    if (step !== activeStep) {
      activeStep = step;
      steps.forEach((s, i) => s.classList.toggle('is-active', i === step));
    }
  }

  if (reduceMotion) {
    // Still pictures only: redraw when the topic changes, never spin
    addEventListener('scroll', () => {
      const before = activeStep;
      updateResearch();
      if (before === activeStep) return;
      stageCloud.morph = stageCloud.targetMorph = activeStep;
      stageCloud.draw(0);
    }, { passive: true });
    return;
  }

  setupReveals();
  if (finePointer) setupHover();

  const progressBar = $('#scroll-progress');
  const strip = $('#topic-strip');
  const portrait = $('.portrait-img');
  let maxScroll = 1;
  let stripLoop = 1;
  const measure = () => {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    stripLoop = strip.scrollWidth / 3; // the topic list is repeated three times
  };
  measure();
  new ResizeObserver(measure).observe(document.body);

  let pointerX = 0;
  let pointerY = 0;
  if (finePointer) {
    addEventListener('pointermove', (e) => {
      pointerX = e.clientX / innerWidth - 0.5;
      pointerY = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  let lastY = -1;
  let lastTime = 0;
  let slowFrames = 0;
  let detailLowered = false;

  function frame(time) {
    if (lenis) lenis.raf(time);
    const y = scrollY;

    if (y !== lastY) {
      lastY = y;
      progressBar.style.transform = `scaleX(${clamp(y / maxScroll, 0, 1)})`;
      if (y < innerHeight * 1.5) {
        portrait.style.translate = `0 ${Math.min(y * 0.04, 34).toFixed(1)}px`;
      }
    }

    if (stageCloud.visible) updateResearch();
    strip.style.transform = `translate3d(${(-((y * 0.35 + time * 0.018) % stripLoop)).toFixed(1)}px, 0, 0)`;

    if (stageCloud.visible) {
      stageCloud.tiltY += (pointerX * 0.5 + y * 0.0006 - stageCloud.tiltY) * 0.06;
      stageCloud.tiltX += (pointerY * 0.3 - stageCloud.tiltX) * 0.06;
      stageCloud.draw(time);
    }

    // Slower device: after a run of long frames, cut points and resolution once
    const delta = time - lastTime;
    lastTime = time;
    if (!detailLowered && delta < 250) {
      slowFrames = delta > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 45) {
        detailLowered = true;
        stageCloud.lowerDetail();
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
