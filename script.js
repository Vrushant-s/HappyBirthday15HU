/* =====================================================================
   EDIT ME — everything you need to change is in this block.
   ===================================================================== */
const CONFIG = {
  HER_NAME: "Isha",          // shown on the invitation and the letter
  BIRTHDAY_DATE: "2026-11-27",   // YYYY-MM-DD (leave "" to hide the date)
  FROM: "all of us",
  // Line breaks are kept. Use \n\n for a new paragraph.
  MESSAGE:
    "We're not great at writing aesthetic lines, so all we can wish for is that you keep smiling and keep dreaming. " +
    "🥂 to all the memories we've made, and to the ones we're yet to make.\n\n" +
    "We hope this year brings you everything you've been wishing for, and a few things you didn't know you wanted. " +
    "Happy birthday Ishuuu!",

  // Soft words that float through the timeline. Set to "" to hide either one.
  WORD_START: "then",
  WORD_LATER: "and now",
  WORD_LATER_AT: 15,               // "and now" appears just before this photo number

  // Family video at the end of the timeline. Use ONE of these two:
  VIDEO_SRC: "",                   // a file you upload, e.g. "family.mp4" (under 25 MB)
  YOUTUBE_ID: "Dm7N2R-3KxQ",                // or an unlisted YouTube video's ID, e.g. "dQw4w9WgXcQ"
  VIDEO_POSTER: "poster.jpg",// still image shown before it plays
  VIDEO_SHAPE: "portrait",         // "landscape" (16:9) or "portrait" (9:16, phone video)
  VIDEO_LABEL: "From all of us",
  VIDEO_HEADING: "A message for you",

  // Soft background music. Starts on her first tap / scroll / key press, loops with a
  // gentle crossfade, and fades out when the family video plays. "" turns music off.
  MUSIC_SRC: "music.mp3",
  MUSIC_VOLUME: 0.35,              // 0 to 1 (ignored on iPhone/iPad, which use the device volume)
};

/* Photos, in timeline order: oldest first, newest last (the order is all that matters).
   Same file names = just replace the photo files. Add or remove lines for any number
   (15–30 works best). shape: "portrait" | "landscape" | "square". alt: a short description. */
const PHOTOS = [
  { src: "photo-01.jpg", shape: "portrait", alt: "Photo 1" },
  { src: "photo-02.jpg", shape: "portrait", alt: "Photo 2" },
  { src: "photo-03.jpg", shape: "portrait", alt: "Photo 3" },
  { src: "photo-04.jpg", shape: "portrait", alt: "Photo 4" },
  { src: "photo-05.jpg", shape: "landscape", alt: "Photo 5" },
  { src: "photo-06.jpg", shape: "portrait", alt: "Photo 6" },
  { src: "photo-07.jpg", shape: "portrait", alt: "Photo 7" },
  { src: "photo-08.jpg", shape: "portrait", alt: "Photo 8" },
  { src: "photo-09.jpg", shape: "portrait", alt: "Photo 9" },
  { src: "photo-10.jpg", shape: "landscape", alt: "Photo 10" },
  { src: "photo-11.jpg", shape: "landscape", alt: "Photo 11" },
  { src: "photo-12.jpg", shape: "portrait", alt: "Photo 12" },
  { src: "photo-13.jpg", shape: "landscape", alt: "Photo 13" },
  { src: "photo-14.jpg", shape: "portrait", alt: "Photo 14" },
  { src: "photo-15.jpg", shape: "landscape", alt: "Photo 15" },
  { src: "photo-16.jpg", shape: "portrait", alt: "Photo 16" },
  { src: "photo-17.jpg", shape: "portrait", alt: "Photo 17" },
  { src: "photo-18.jpg", shape: "landscape", alt: "Photo 18" },
  { src: "photo-19.jpg", shape: "portrait", alt: "Photo 19" },
  { src: "photo-20.jpg", shape: "portrait", alt: "Photo 20" },
  { src: "photo-21.jpg", shape: "portrait", alt: "Photo 21" },
  { src: "photo-22.jpg", shape: "portrait", alt: "Photo 22" },
  { src: "photo-23.jpg", shape: "landscape", alt: "Photo 23" },
  { src: "photo-24.jpg", shape: "portrait", alt: "Photo 24" },
  { src: "photo-25.jpg", shape: "portrait", alt: "Photo 25" },
  { src: "photo-26.jpg", shape: "portrait", alt: "Photo 26" },
  { src: "photo-27.jpg", shape: "portrait", alt: "Photo 27" },
];
/* ===================================================================== */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const params = new URLSearchParams(location.search); // preview helpers: ?burst=1.2

  /* ---------- text from CONFIG ---------- */
  function fillConfig() {
    const name = (CONFIG.HER_NAME || "").trim() || "you";
    let dateText = "", yearText = "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((CONFIG.BIRTHDAY_DATE || "").trim());
    if (m) {
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      dateText = new Intl.DateTimeFormat(navigator.languages || undefined, { day: "numeric", month: "long", year: "numeric" }).format(d);
      yearText = m[1];
    }
    const values = {
      HER_NAME: name,
      FROM: (CONFIG.FROM || "").trim(),
      MESSAGE: (CONFIG.MESSAGE || "").trim(),
      BIRTHDAY_DATE: dateText,
      BIRTHDAY_YEAR: yearText,
      VIDEO_LABEL: (CONFIG.VIDEO_LABEL || "").trim(),
      VIDEO_HEADING: (CONFIG.VIDEO_HEADING || "").trim(),
    };
    document.querySelectorAll("[data-config]").forEach((el) => {
      const v = values[el.dataset.config];
      el.textContent = v || "";
      if (!v && el.dataset.config !== "HER_NAME") el.hidden = true;
    });
    document.title = `Happy birthday, ${name}!`;
  }

  /* ---------- fit her name on one line when it can ---------- */
  function fitName() {
    const el = $(".invite__name");
    if (!el) return;
    const text = (el.textContent || "").trim();
    const avail = el.parentElement.clientWidth - 24;
    const m = document.createElement("canvas").getContext("2d");
    m.font = '700 100px "Fredoka", "Trebuchet MS", sans-serif';
    const at100 = (t) => Math.max(1, m.measureText(t).width + 30);
    const longestWord = text.split(/[\s-]+/).reduce((a, w) => (at100(w) > at100(a) ? w : a), "");
    let size = Math.floor((100 * avail) / at100(text) * 0.95);
    if (size < 60) size = Math.max(36, Math.floor((100 * avail) / at100(longestWord) * 0.95));
    size = Math.min(window.innerWidth < 768 ? 120 : 200, size);
    document.documentElement.style.setProperty("--name-size", size + "px");
  }

  /* ---------- seeded random: same layout every visit ---------- */
  function seeded(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* =====================================================================
     JOURNEY: zoom-through memory timeline
     ===================================================================== */
  const SHAPES = { portrait: [4, 5], landscape: [5, 4], square: [1, 1] };
  const DIMS = { portrait: [1200, 1500], landscape: [1500, 1200], square: [1200, 1200] };
  const UNIT = 0.8;   // screens of scrolling per photo
  const HOLD = 0.7;   // screens of scrolling that rest on the video at the end
  const journey = $("#journey"), stage = $("#stage"), track = $("#track"), cue = $("#cue");
  const videoItem = $("#family");
  let items = [];     // { el, kind, pos, shape, x, y, r, dxr, dyr, dr, w, h, img, on, loaded }

  function buildJourney() {
    const list = Array.isArray(PHOTOS) ? PHOTOS.filter((p) => p && p.src) : [];
    const rand = seeded(1207);
    const frag = document.createDocumentFragment();
    let pos = 0;
    const later = CONFIG.WORD_LATER_AT ? Math.max(1, CONFIG.WORD_LATER_AT - 1) : Math.max(2, Math.round(list.length * 0.68));
    const addWord = (text) => {
      if (!text) return;
      const li = document.createElement("li");
      li.className = "j-item j-word";
      li.textContent = text;
      li.setAttribute("aria-hidden", "true");
      frag.appendChild(li);
      items.push({ el: li, kind: "word", pos: pos++, x: 0, y: 0, r: 0, dxr: (rand() - 0.5) * 2, dyr: 0, dr: 0 });
    };
    addWord((CONFIG.WORD_START || "").trim());
    list.forEach((p, i) => {
      if (i === later && (CONFIG.WORD_LATER_AT || list.length > 5)) addWord((CONFIG.WORD_LATER || "").trim());
      const shape = SHAPES[p.shape] ? p.shape : "portrait";
      const li = document.createElement("li");
      li.className = `j-item j-photo is-${shape}` + (i % 3 === 2 ? " alt-gold" : i % 4 === 1 ? " alt-sage" : "");
      const fig = document.createElement("figure");
      fig.className = "polaroid";
      const frame = document.createElement("div");
      frame.className = "polaroid__frame";
      const img = document.createElement("img");
      const [w, h] = DIMS[shape];
      img.width = w; img.height = h;
      img.alt = p.alt || `Photo ${i + 1}`;
      img.decoding = "async";
      if (i < 3) img.src = p.src; else { img.loading = "lazy"; img.dataset.src = p.src; }
      img.addEventListener("error", () => { li.dataset.broken = "1"; li.style.display = "none"; }, { once: true });
      frame.appendChild(img);
      const c1 = document.createElement("span"), c2 = document.createElement("span");
      c1.className = "corner corner--tl"; c2.className = "corner corner--br";
      const tape = document.createElement("span");
      tape.className = "tape";
      [c1, c2, tape].forEach((e) => e.setAttribute("aria-hidden", "true"));
      fig.append(frame, c1, c2);
      li.append(tape, fig);
      const side = i % 2 ? 1 : -1;
      const r = side * (1.2 + rand() * 2.6);
      li.style.setProperty("--r", r.toFixed(2) + "deg");
      frag.appendChild(li);
      items.push({
        el: li, kind: "photo", pos: pos++, shape, img,
        lane: side * (0.35 + rand() * 0.65), laneY: (rand() - 0.5) * 2,
        r, dxr: side * (0.4 + rand() * 0.6), dyr: (rand() - 0.5), dr: (rand() - 0.5) * 6,
      });
    });
    track.insertBefore(frag, videoItem);
    items.push({ el: videoItem, kind: "video", pos: pos + 0.25, x: 0, y: 0, r: 0, dxr: 0, dyr: 0, dr: 0 });
    // earlier items sit in front of later ones
    items.forEach((it, k) => { it.el.style.zIndex = String(items.length - k); });
  }

  /* fallback: calm stacked column that fades items in (no zoom) */
  function stackedMode() {
    items.forEach((it) => { if (it.img && it.img.dataset.src) { it.img.src = it.img.dataset.src; delete it.img.dataset.src; } });
    if (!("IntersectionObserver" in window)) { items.forEach((it) => it.el.classList.add("is-seen")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-seen"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -10% 0px" });
    items.forEach((it) => io.observe(it.el));
  }

  /* sizes and in-focus positions so that every item, at its focus moment,
     sits fully inside the stage (rotation and tape included) */
  let W = 0, H = 0, lastPos = 0, journeyTop = 0, journeyLen = 1, vh = 1;
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight; vh = window.innerHeight;
    const small = W < 768;
    const pad = small ? 8 : 12, padB = small ? 30 : 44, tape = 9, margin = small ? 14 : 28;
    items.forEach((it) => {
      if (it.kind === "photo") {
        const [aw, ah] = SHAPES[it.shape];
        const maxW = Math.min(W * (small ? 0.74 : 0.5), it.shape === "landscape" ? 760 : 560);
        const maxH = H * (small ? 0.66 : 0.74);
        const th = Math.abs(it.r) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
        // polaroid outer size for a given frame width fw
        const outer = (fw) => [fw + 2 * pad, (fw * ah) / aw + pad + padB];
        let fw = maxW - 2 * pad;
        for (let k = 0; k < 40; k++) {          // shrink until the rotated box fits
          const [w, h] = outer(fw);
          const bw = w * c + h * s, bh = w * s + h * c + tape;
          if (bw <= Math.min(maxW, W - 2 * margin) && bh <= maxH) break;
          fw *= 0.96;
        }
        const [w, h] = outer(fw);
        const bw = w * c + h * s, bh = w * s + h * c + tape;
        it.w = w; it.h = h;
        const roomX = Math.max(0, (W - bw) / 2 - margin);
        const roomY = Math.max(0, (H - bh) / 2 - margin - (small ? 40 : 48)); // keep clear of the cue line
        it.x = it.lane * roomX * 0.8;
        it.y = it.laneY * roomY * 0.6;
      } else if (it.kind === "word") {
        it.el.style.width = "max-content";
        it.w = it.el.offsetWidth; it.h = it.el.offsetHeight;
        it.el.style.width = "";
        it.x = 0; it.y = 0;
      } else { // video frame
        const ratio = CONFIG.VIDEO_SHAPE === "portrait" ? 9 / 16 : 16 / 9;
        videoItem.style.setProperty("--v-aspect", ratio === 16 / 9 ? "16 / 9" : "9 / 16");
        const frameW = videoItem.querySelector(".vframe");
        const media = $("#vmedia");
        videoItem.style.setProperty("--w", Math.min(W - 2 * margin, small ? 9999 : 980) + "px"); // provisional, to measure
        const chrome = frameW.offsetHeight - media.offsetHeight;          // label + heading + padding
        const sidePad = frameW.offsetWidth - media.offsetWidth;
        let mw = Math.min(W - 2 * margin - sidePad, small ? 9999 : 900);
        let mh = mw / ratio;
        const maxMh = H - 2 * margin - chrome;
        if (mh > maxMh) { mh = maxMh; mw = mh * ratio; }
        it.w = Math.round(mw + sidePad); it.h = Math.round(mh + chrome);
        it.x = 0; it.y = 0;
      }
      it.el.style.setProperty("--w", it.w + "px");
      it.el.style.setProperty("--h", it.h + "px");
    });
    // the video's real height can change once its width changes; measure again
    const v = items[items.length - 1];
    v.h = videoItem.offsetHeight; videoItem.style.setProperty("--h", v.h + "px");

    lastPos = items[items.length - 1].pos;
    const screens = lastPos * UNIT + HOLD + 1;
    journey.style.setProperty("--journey-h", (screens * vh).toFixed(0) + "px");
    const rect = journey.getBoundingClientRect();
    journeyTop = rect.top + window.scrollY;
    journeyLen = Math.max(1, journey.offsetHeight - vh);
    dirty = true;
  }

  /* camera: scroll -> target position, eased, with a gentle dwell on each photo */
  function dwell(u) {
    const b = Math.floor(u), f = u - b;
    return b + f - Math.sin(2 * Math.PI * f) / (2 * Math.PI) * 0.82;
  }
  function targetCam() {
    const p = clamp((window.scrollY - journeyTop) / journeyLen, 0, 1);
    const moving = (lastPos * UNIT) / (lastPos * UNIT + HOLD);       // last part of the scroll holds on the video
    const u = clamp(p / moving, 0, 1) * lastPos;
    return dwell(u);
  }

  let cam = 0, rafId = 0, last = 0, active = false, dirty = true;
  function render(c) {
    const small = W < 768;
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      if (it.el.dataset.broken) continue;
      const d = it.pos - c;                     // > 0 ahead of the camera, < 0 passed
      const on = d > -0.45 && d < 4.2;
      if (on !== it.on) {
        it.on = on;
        it.el.classList.toggle("is-on", on);
        it.el.style.willChange = on ? "transform, opacity" : "";
      }
      if (it.img && it.img.dataset.src && d < 5) { it.img.src = it.img.dataset.src; delete it.img.dataset.src; }
      if (!on) continue;
      let s, o, x, y, r;
      if (d >= 0) {
        s = 1 / (1 + d * 0.62);
        o = d > 3 ? clamp((4.2 - d) / 1.2, 0, 1) : 1;  // fade in far away; solid once near (no see-through ghosts)
        x = (it.x + it.dxr * d * W * (small ? 0.26 : 0.3)) * s;      // far photos spread out, converge as they near
        y = (it.y + it.dyr * d * H * 0.12) * s - d * H * 0.02;
        r = it.r + it.dr * d;
      } else {                                   // passing the viewer: grows and fades quickly
        const e = -d;
        s = 1 + e * 1.7;
        o = clamp(1 - e / 0.38, 0, 1);
        x = it.x * s + it.dxr * e * 60;
        y = it.y * s;
        r = it.r - it.dr * e;
      }
      if (it.kind === "video") { r = 0; if (d < 0.02) { s = 1; o = 1; } }
      it.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotate(${r.toFixed(2)}deg)`;
      it.el.style.opacity = o.toFixed(3);
      if (it.kind === "video") it.el.classList.toggle("is-live", d < 0.15);
    }
    cue.style.opacity = String(clamp(1 - c / 0.35, 0, 1));
    updateBg();
  }
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const target = targetCam();
    const k = 1 - Math.exp(-dt * 7);             // smoothing: natural ease, no jumps
    const prev = cam;
    cam += (target - cam) * k;
    if (Math.abs(target - cam) < 0.0004) cam = target;
    if (cam !== prev || dirty) { render(cam); dirty = false; }
    if (active || cam !== target) rafId = requestAnimationFrame(tick);
    else rafId = 0;
  }
  function wake() { if (!rafId) { last = performance.now(); rafId = requestAnimationFrame(tick); } }

  function startJourney() {
    journey.classList.add("is-3d");
    layout();
    cam = targetCam();
    render(cam);
    const io = new IntersectionObserver((es) => {
      active = es[0].isIntersecting;
      if (active) wake();
    }, { rootMargin: "50% 0px 50% 0px" });
    io.observe(journey);
    window.addEventListener("scroll", wake, { passive: true });
    let rt = 0;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { layout(); cam = targetCam(); render(cam); }, 120);
    }, { passive: true });
  }

  /* =====================================================================
     BACKGROUND: sharp photo <-> frosted glass, driven by scroll
     - two fixed layers: the sharp photo underneath, a pre-blurred copy on top.
       Only the top layer's opacity changes (never the blur radius), so it stays smooth on phones.
     - sharp on the invitation, eases to frosted glass as she enters the photos, stays frosted for
       every photo, then eases back to sharp as the video arrives and stays sharp through the note.
     ===================================================================== */
  const softBg = $("#bg-soft");
  let bgLevel = -1, bgRaf = 0;
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  function bgTarget() {
    if (journey.classList.contains("is-3d")) {
      const enter = smooth((window.scrollY - (journeyTop - vh * 0.9)) / (vh * 0.9));  // over the screen before the photos
      const leave = smooth((cam - (lastPos - 1.2)) / 1.1);                          // between the last photo and the video
      return enter * (1 - leave);
    }
    // calm stacked version: blurred while the photos are on screen, sharp for the video and the note
    const h = window.innerHeight, jr = journey.getBoundingClientRect(), vr = videoItem.getBoundingClientRect();
    return jr.top < h * 0.5 && vr.top > h * 0.6 ? 1 : 0;
  }
  function updateBg() {
    bgRaf = 0;
    if (!softBg) return;
    let l = bgTarget();
    if (reduceMotion) l = l > 0.5 ? 1 : 0;       // reduced motion: just switch state, no easing
    if (Math.abs(l - bgLevel) < 0.004 && bgLevel !== -1) return;
    bgLevel = l;
    softBg.style.opacity = l.toFixed(3);
  }
  function queueBg() { if (!bgRaf) bgRaf = requestAnimationFrame(updateBg); }
  window.addEventListener("scroll", queueBg, { passive: true });
  window.addEventListener("resize", queueBg, { passive: true });

  /* =====================================================================
     STICKERS: small flat vectors floating in the margins (never over photos or text)
     ===================================================================== */
  // [symbol, side, edge (vw), size (px), tilt (deg), on phones?]
  // Each side is one slow lane: stickers keep their spacing, so they never pile up on each other.
  const STICKERS = [
    ["s-toast",  "l", 1.4, 104,  -8, 1], ["s-ben",    "r", 1.8, 112,   5, 1],
    ["s-bag",    "l", 2.6,  88,   7, 0], ["s-plane",  "r", 3.4,  80,  28, 1],
    ["s-bee",    "l", 5.0,  50, -12, 1], ["s-bus",    "r", 1.2, 104,  -4, 0],
    ["s-heel",   "l", 1.6,  90, -10, 0], ["s-bee",    "r", 5.0,  44,  14, 1],
    ["s-case",   "l", 3.0,  86,   6, 1], ["s-pass",   "r", 2.6,  76,  12, 0],
    ["s-cam",    "l", 1.8,  82,  -7, 0], ["s-jacket", "r", 2.2,  92,  -6, 0],
    ["s-spark",  "l", 6.0,  34,   0, 0], ["s-box",    "r", 1.6,  98,   4, 0],
    ["s-bee",    "l", 4.4,  38,  -8, 0], ["s-shades", "r", 4.0,  72,  10, 0],
  ];
  const LANE_SPEED = { l: 0.14, r: 0.22 };   // px drifted per px scrolled (slower than the page)
  function setupStickers() {
    const host = $("#deco");
    if (!host) return;
    const NS = "http://www.w3.org/2000/svg";
    const nodes = STICKERS.map((d, i) => {
      const el = document.createElement("div");
      el.className = "dk";
      el.dataset.side = d[1];
      if (d[5]) el.dataset.m = "1";
      el.style.setProperty("--sz", d[3]);
      el.style.setProperty("--e", d[2]);
      el.style.setProperty("--rot", d[4] + "deg");
      el.style.setProperty("--dur", (4.2 + (i % 5) * 0.9).toFixed(1) + "s");
      el.style.setProperty("--dl", (-(i * 0.7) % 4).toFixed(1) + "s");
      const inner = document.createElement("div");
      inner.className = "dk__in";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      const use = document.createElementNS(NS, "use");
      use.setAttribute("href", "#" + d[0]);
      svg.appendChild(use);
      inner.appendChild(svg);
      el.appendChild(inner);
      host.appendChild(el);
      return { el, d, size: d[3], visible: true, slot: 0, n: 1, span: 1 };
    });
    let H = window.innerHeight, rafS = 0, k = 1;
    const place = () => {
      rafS = 0;
      const sy = window.scrollY;
      for (const n of nodes) {
        if (!n.visible) continue;
        let y = n.slot;
        if (!reduceMotion) y = ((((n.slot - sy * LANE_SPEED[n.d[1]]) % n.span) + n.span) % n.span);
        n.el.style.transform = `translate3d(0, ${(y - 130 * k).toFixed(1)}px, 0)`;   // wraps while off-screen
      }
    };
    const measure = () => {
      H = window.innerHeight;
      const w = window.innerWidth;
      k = w < 768 ? 0.5 : w <= 1100 ? 0.8 : 1;
      nodes.forEach((n) => { n.visible = w >= 768 || !!n.d[5]; });
      ["l", "r"].forEach((side, si) => {
        const lane = nodes.filter((n) => n.visible && n.d[1] === side);
        const span = H + 260 * k;
        lane.forEach((n, i) => { n.span = span; n.slot = ((i + (si ? 0.5 : 0.15)) / lane.length) * span; });
      });
      place();
    };
    measure();
    requestAnimationFrame(() => nodes.forEach((n) => n.el.classList.add("on")));
    if (!reduceMotion) window.addEventListener("scroll", () => { if (!rafS) rafS = requestAnimationFrame(place); }, { passive: true });
    window.addEventListener("resize", () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); }, { passive: true });
  }

  // used by the preview script only: the scroll position where item k is in focus
  window.__bdayFocusY = (k) => {
    const it = items[k]; if (!it) return null;
    const moving = (lastPos * UNIT) / (lastPos * UNIT + HOLD);
    return journeyTop + (it.pos / lastPos) * moving * journeyLen;
  };
  window.__bdayCount = () => items.length;

  /* ---------- family video ---------- */
  function setupVideo() {
    const frame = videoItem.querySelector(".vframe");
    const media = $("#vmedia"), poster = $("#vposter"), play = $("#vplay"), empty = $("#vempty");
    const src = (CONFIG.VIDEO_SRC || "").trim(), yt = (CONFIG.YOUTUBE_ID || "").trim();
    if (CONFIG.VIDEO_POSTER) poster.src = CONFIG.VIDEO_POSTER;
    poster.addEventListener("error", () => { poster.style.visibility = "hidden"; }, { once: true });
    if (!src && !yt) { frame.classList.add("is-empty"); empty.hidden = false; return; }
    play.addEventListener("click", () => {
      if (yt) {
        music.stopForVideo();          // the YouTube player starts right away

        const f = document.createElement("iframe");
        f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
        f.title = CONFIG.VIDEO_HEADING || "Family video";
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.allowFullscreen = true;
        f.referrerPolicy = "strict-origin-when-cross-origin";
        media.appendChild(f);
      } else {
        const v = document.createElement("video");
        v.src = src; v.poster = poster.src;
        v.controls = true; v.playsInline = true; v.preload = "metadata";
        v.setAttribute("playsinline", "");
        v.addEventListener("play", () => music.stopForVideo());
        media.appendChild(v);
        v.play().catch(() => {});
        v.focus({ preventScroll: true });
      }
      poster.remove(); play.remove();
    }, { once: true });
  }

  /* =====================================================================
     CONFETTI: slow, natural fall; fades out gently on early input
     ===================================================================== */
  const COLORS = ["#F5B800", "#E8891C", "#D9412B", "#5E8C31", "gold", "gold", "#8EC5E8", "#F6EFE3", "#D9412B", "#2B2D35"];
  const RIBBONS = ["#D9412B", "#5E8C31", "gold", "gold", "#E8891C", "#8EC5E8"];
  const GOLD = ["#E8891C", "#F5B800", "#FFD95A"];
  const canvas = $("#burst-canvas"), overlay = $("#burst"), ctx = canvas.getContext("2d");
  let CW = 0, CH = 0, parts = [], craf = 0, clast = 0, crunning = false, fadeStart = 0;
  const FADE_MS = 520;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function csize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    CW = window.innerWidth; CH = window.innerHeight;
    canvas.width = Math.round(CW * dpr); canvas.height = Math.round(CH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function confetto(x, y, vx, vy, life) {
    return {
      kind: "c", x, y, vx, vy, w: rnd(7, 13), h: rnd(4, 8), rot: rnd(0, 6.28), vr: rnd(-5, 5),
      flip: rnd(0, 6.28), vf: rnd(4, 9), shape: Math.random() < 0.22 ? "o" : "r",
      sway: rnd(18, 42), swf: rnd(1.6, 3.2), ph: rnd(0, 6.28),
      color: pick(COLORS), life, age: 0, drag: rnd(1.5, 2.1), g: rnd(220, 300),
    };
  }
  function streamer(x, y, vx, vy, life) {
    return {
      kind: "s", x, y, vx, vy, color: pick(RIBBONS), width: rnd(1.6, 3), trail: [],
      ph: rnd(0, 6.28), freq: rnd(7, 12), amp: rnd(10, 20),
      sway: rnd(10, 24), swf: rnd(1, 2), life, age: 0, drag: rnd(1.6, 2.2), g: rnd(160, 220),
    };
  }
  function firePoppers() {
    const small = CW < 600, reach = Math.max(CH, CW * 0.7);
    const nC = small ? 240 : 400, nS = small ? 12 : 20;
    // two poppers in the bottom corners, aimed up and across
    [[-10, CH + 10, 1], [CW + 10, CH + 10, -1]].forEach(([gx, gy, dir]) => {
      for (let i = 0; i < nC * 0.36; i++) {
        const a = -Math.PI / 2 + dir * rnd(0.25, 0.85), v = reach * rnd(1.1, 2.3);
        parts.push(confetto(gx, gy, Math.cos(a) * v, Math.sin(a) * v, rnd(2.6, 4)));
      }
      for (let i = 0; i < nS * 0.4; i++) {
        const a = -Math.PI / 2 + dir * rnd(0.3, 0.8), v = reach * rnd(1.2, 2.1);
        parts.push(streamer(gx, gy, Math.cos(a) * v, Math.sin(a) * v, rnd(2.8, 4)));
      }
    });
    // a soft shower from the top so the whole page is covered
    for (let i = 0; i < nC * 0.28; i++)
      parts.push(confetto(rnd(0, CW), rnd(-CH * 0.25, -10), rnd(-40, 40), rnd(20, 160), rnd(2.8, 4)));
    for (let i = 0; i < nS * 0.2; i++)
      parts.push(streamer(rnd(CW * 0.1, CW * 0.9), -10, rnd(-30, 30), rnd(80, 200), rnd(2.8, 3.8)));
  }
  function cstep(dt, fade) {
    ctx.clearRect(0, 0, CW, CH);
    let alive = 0;
    for (const p of parts) {
      p.age += dt;
      if (p.age > p.life) continue;
      alive++;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy = p.vy * k + p.g * dt * k;
      p.x += (p.vx + Math.sin(p.ph + p.age * p.swf * 6.283 / 2) * p.sway) * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, (p.life - p.age) / 0.7) * fade;
      if (p.kind === "c") {
        p.rot += p.vr * dt; p.flip += p.vf * dt;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.flip));
        if (p.color === "gold") {
          const c = Math.cos(p.flip);
          ctx.fillStyle = c > 0.55 ? GOLD[2] : c > -0.2 ? GOLD[1] : GOLD[0];
        } else ctx.fillStyle = p.color;
        if (p.shape === "o") { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.7, 0, 6.283); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else {
        const sp = Math.hypot(p.vx, p.vy) || 1;
        const nx = -p.vy / sp, ny = p.vx / sp;
        const wob = Math.sin(p.ph + p.age * p.freq) * p.amp;
        p.trail.push(p.x + nx * wob, p.y + ny * wob);
        if (p.trail.length > 140) p.trail.splice(0, 2);
        ctx.strokeStyle = p.color === "gold" ? GOLD[1] : p.color;
        ctx.lineWidth = p.width; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(p.trail[0], p.trail[1]);
        for (let i = 2; i < p.trail.length; i += 2) ctx.lineTo(p.trail[i], p.trail[i + 1]);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    return alive;
  }
  function cloop(t) {
    const dt = Math.min(0.05, (t - clast) / 1000 || 0.016);
    clast = t;
    let fade = 1;
    if (fadeStart) fade = clamp(1 - (t - fadeStart) / FADE_MS, 0, 1);
    const alive = cstep(dt, fade);
    if (alive && fade > 0 && crunning) craf = requestAnimationFrame(cloop);
    else cstop();
  }
  function cstart() {
    csize(); crunning = true; fadeStart = 0;
    overlay.classList.add("is-live");
    clast = performance.now();
    cancelAnimationFrame(craf);
    craf = requestAnimationFrame(cloop);
  }
  function cstop() {
    crunning = false; cancelAnimationFrame(craf);
    parts = []; fadeStart = 0;
    ctx.clearRect(0, 0, CW, CH);
    overlay.classList.remove("is-live");
  }
  function cfadeOut() { if (crunning && !fadeStart) fadeStart = performance.now(); }

  /* ---------- intro ---------- */
  function enter() { $(".invite").classList.add("is-entered"); }
  function intro() {
    if (reduceMotion) { requestAnimationFrame(enter); return; }
    cstart();
    firePoppers();
    const freeze = params.get("burst");
    if (freeze) {                              // preview helper: draw one frozen frame
      crunning = false; cancelAnimationFrame(craf);
      const t = clamp(parseFloat(freeze) || 1, 0, 4);
      for (let s = 0; s < t; s += 1 / 60) cstep(1 / 60, 1);
      enter();
      return;
    }
    setTimeout(enter, 350);
    // early tap / click / key / scroll: let it fade out softly instead of cutting it
    const stopEvents = ["pointerdown", "keydown", "wheel", "touchmove", "scroll"];
    const onInput = () => { cfadeOut(); stopEvents.forEach((e) => window.removeEventListener(e, onInput)); };
    setTimeout(() => stopEvents.forEach((e) => window.addEventListener(e, onInput, { passive: true })), 120);
  }

  /* =====================================================================
     MUSIC: soft background track
     - browsers block sound until a real interaction, so it starts on her first
       tap / click / key / scroll (one try on load too) and fades in over ~2 s
     - loops seamlessly: two players crossfade ~1.5 s before the end
     - fades out and pauses when the family video plays; never auto-resumes
       after that, or after she mutes it. The corner button brings it back.
     - pauses while the tab is hidden, resumes when she comes back
     ===================================================================== */
  const noMusic = { stopForVideo() {} };
  let music = noMusic;
  function setupMusic() {
    const src = (CONFIG.MUSIC_SRC || "").trim();
    const a0 = $("#music"), btn = $("#music-toggle");
    if (!src || !a0 || !btn || typeof a0.play !== "function") {
      if (btn) btn.remove();
      if (a0) a0.remove();
      return noMusic;
    }
    const VOL = clamp(Number(CONFIG.MUSIC_VOLUME) || 0.35, 0, 1);
    const XF = 1.5;                       // crossfade seconds at the loop point
    a0.src = src; a0.loop = false; a0.preload = "none";
    const a1 = a0.cloneNode(false); a1.removeAttribute("id"); a1.src = src;
    a0.after(a1);
    const els = [a0, a1], mix = [1, 0];
    let cur = 0, xf = 0, wanted = false, userMuted = false, videoStopped = false, hiddenPaused = false, warmed = false;
    let g = 0, gFrom = 0, gTo = 0, gT0 = 0, gDur = 1, onFaded = null, timer = 0;

    const apply = () => els.forEach((el, i) => {
      const v = clamp(VOL * g * g * mix[i], 0, 1);          // squared = smoother to the ear
      if (Math.abs(el.volume - v) > 0.002) { try { el.volume = v; } catch (e) {} }
    });
    function fadeTo(to, ms, done) {
      gFrom = g; gTo = to; gT0 = performance.now(); gDur = Math.max(1, ms); onFaded = done || null;
      if (!timer) timer = setInterval(tick, 40);
    }
    function abortCrossfade() {
      if (!xf) return;
      const old = els[cur];
      cur = mix[1 - cur] >= mix[cur] ? 1 - cur : cur;      // keep whichever is louder
      if (els[cur] !== old) { old.pause(); old.currentTime = 0; }
      else { els[1 - cur].pause(); els[1 - cur].currentTime = 0; }
      mix[cur] = 1; mix[1 - cur] = 0; xf = 0;
    }
    const pauseAll = () => { abortCrossfade(); els.forEach((el) => el.pause()); };
    function tick() {
      const now = performance.now();
      const p = clamp((now - gT0) / gDur, 0, 1);
      g = gFrom + (gTo - gFrom) * p;
      if (p >= 1 && onFaded) { const f = onFaded; onFaded = null; f(); }
      const a = els[cur], b = els[1 - cur], d = a.duration;
      if (wanted && !xf && !a.paused && isFinite(d) && d > XF * 3 && a.currentTime >= d - XF) {
        xf = now; b.currentTime = 0; b.play().catch(() => {});
      }
      if (xf) {
        const q = clamp((now - xf) / (XF * 1000), 0, 1);
        mix[cur] = Math.cos(q * Math.PI / 2); mix[1 - cur] = Math.sin(q * Math.PI / 2);   // equal-power
        if (q >= 1) { a.pause(); a.currentTime = 0; cur = 1 - cur; mix[cur] = 1; mix[1 - cur] = 0; xf = 0; }
      }
      apply();
      if (p >= 1 && !xf && els.every((el) => el.paused)) { clearInterval(timer); timer = 0; }
    }
    // safety net: if a crossfade was missed (e.g. a throttled timer), restart from the top
    els.forEach((el) => el.addEventListener("ended", () => {
      if (!wanted || el !== els[cur] || xf) return;
      const b = els[1 - cur]; cur = 1 - cur; mix[cur] = 1; mix[1 - cur] = 0;
      b.currentTime = 0; apply(); b.play().catch(() => {});
    }));
    // very short tracks: just let the browser loop
    a0.addEventListener("loadedmetadata", () => { if (a0.duration && a0.duration <= XF * 3) a0.loop = true; }, { once: true });

    function ui() {
      btn.classList.toggle("is-on", wanted);
      btn.setAttribute("aria-pressed", wanted ? "true" : "false");
      btn.setAttribute("aria-label", wanted ? "Mute music" : "Play music");
      btn.title = wanted ? "Mute music" : "Play music";
    }
    let pending = false;
    function start(ms) {
      if (wanted || pending || userMuted || videoStopped) return;
      pending = true;
      if (!timer) g = 0;
      apply();
      let p;
      try { p = els[cur].play(); } catch (e) { p = Promise.reject(e); }
      Promise.resolve(p).then(() => {
        pending = false;
        if (userMuted || videoStopped) { pauseAll(); return; }   // changed her mind while loading
        wanted = true; ui(); stopListening();
        fadeTo(1, ms);
        if (!warmed) { warmed = true; els[1 - cur].preload = "auto"; }  // ready for the loop crossfade
      }).catch(() => { pending = false; });                      // blocked: wait for a real interaction
    }
    function halt(ms) {
      wanted = false; ui();
      fadeTo(0, ms, pauseAll);
    }

    // first real interaction starts it (the tap that clears the confetti counts)
    const startEvents = ["pointerdown", "keydown", "wheel", "touchmove", "touchend", "click"];
    function onFirst(e) {
      const t = e.target;
      if (t && t.closest && t.closest("#music-toggle, #vmedia")) return;   // those handle themselves
      start(2000);
    }
    const stopListening = () => startEvents.forEach((ev) => window.removeEventListener(ev, onFirst, true));
    startEvents.forEach((ev) => window.addEventListener(ev, onFirst, { capture: true, passive: true }));

    btn.addEventListener("click", () => {
      if (wanted) { userMuted = true; stopListening(); halt(350); }
      else { userMuted = false; videoStopped = false; hiddenPaused = false; start(700); }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (wanted) { hiddenPaused = true; onFaded = null; pauseAll(); }
      } else if (hiddenPaused) {
        hiddenPaused = false;
        if (!wanted) return;
        g = 0; apply();
        els[cur].play().then(() => fadeTo(1, 800)).catch(() => { wanted = false; ui(); });
      }
    });

    btn.hidden = false;
    ui();
    start(2000);                         // works only if the browser already allows sound
    return {
      stopForVideo() {
        videoStopped = true; stopListening();
        if (wanted || pending) halt(1000);
      },
      // for testing in the console
      get state() { return { wanted, userMuted, videoStopped, cur, g, paused: els.map((e) => e.paused) }; },
    };
  }

  /* ---------- boot ---------- */
  fillConfig();
  fitName();
  buildJourney();
  music = setupMusic();
  setupVideo();
  setupStickers();
  if (reduceMotion || !("IntersectionObserver" in window)) stackedMode();
  else startJourney();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    fitName();
    if (journey.classList.contains("is-3d")) { layout(); cam = targetCam(); render(cam); }
  });
  let nt = 0;
  window.addEventListener("resize", () => { clearTimeout(nt); nt = setTimeout(fitName, 150); }, { passive: true });
  window.addEventListener("resize", () => { if (crunning) csize(); }, { passive: true });
  updateBg();
  intro();
})();
