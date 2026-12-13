import "./styles/main.css";
import Lenis from "lenis";
import { salonStatus } from "./lib/hours";

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const root = document.documentElement;
const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
let reduced = mqReduce.matches;

/* ---------- mode flags ---------- */
function setModes() {
  reduced = mqReduce.matches;
  root.classList.toggle("is-scrub", !reduced);
  root.classList.toggle("is-wide", !reduced && window.innerWidth >= 900);
}
setModes();

/* ---------- active nav ---------- */
(function activeNav() {
  const here = location.pathname.replace(/\/$/, "").split("/").pop()?.replace(/\.html$/, "") ?? "";
  $$("a[data-p]").forEach((a, i) => {
    a.closest("li")?.style.setProperty("--i", String(i));
    if (a.dataset.p === here) a.setAttribute("aria-current", "page");
  });
})();

/* ---------- smooth scroll ---------- */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: true });
  const raf = (t: number) => { lenis?.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* ---------- header + menu ---------- */
const header = $("[data-header]");
const menuBtn = $<HTMLButtonElement>("[data-menu]");
const nav = $("[data-nav]");
function setMenu(open: boolean) {
  if (!header || !menuBtn) return;
  header.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".menu-label")!.textContent = open ? "Close" : "Menu";
  document.body.style.overflow = open ? "hidden" : "";
  open ? lenis?.stop() : lenis?.start();
  $$("main, footer, .bookbar").forEach((el) => ((el as HTMLElement & { inert: boolean }).inert = open));
  if (open) $("a", nav!)?.focus({ preventScroll: true });
}
menuBtn?.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuBtn?.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
});
nav?.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); });

/* ---------- preloader (home, once per session) ---------- */
const pre = $("[data-pre]");
if (pre && !root.classList.contains("no-pre") && !reduced) {
  document.body.style.overflow = "hidden";
  lenis?.stop();
  window.setTimeout(() => {
    pre.classList.add("is-done");
    document.body.style.overflow = "";
    lenis?.start();
    try { sessionStorage.setItem("vp", "1"); } catch { /* private mode */ }
    window.setTimeout(() => pre.remove(), 1100);
  }, 1500);
} else {
  try { sessionStorage.setItem("vp", "1"); } catch { /* private mode */ }
  pre?.remove();
}

/* ---------- reveals ---------- */
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
$$("[data-reveal],[data-arch-reveal],.bar-row").forEach((el) => io.observe(el));

/* ---------- open / closed ---------- */
function paintStatus() {
  const s = salonStatus();
  $$("[data-status]").forEach((el) => {
    el.classList.toggle("is-open", s.open);
    el.classList.toggle("is-closed", !s.open);
    const t = el.querySelector("[data-status-text]");
    if (t) t.textContent = s.text;
  });
}
paintStatus();
window.setInterval(paintStatus, 60_000);

/* ---------- pointer light on arches ---------- */
$$<HTMLElement>(".arch-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

/* ---------- statement words ---------- */
const stmt = $("[data-split]");
let words: HTMLElement[] = [];
if (stmt) {
  const text = stmt.textContent?.trim() ?? "";
  stmt.textContent = "";
  text.split(/\s+/).forEach((w, i, arr) => {
    const s = document.createElement("span");
    s.className = "w";
    s.textContent = w + (i < arr.length - 1 ? " " : "");
    stmt.appendChild(s);
    words.push(s);
  });
}

/* ---------- scroll choreography ---------- */
const heroWrap = $("[data-hero-wrap]");
const heroArch = $("[data-hero-arch]");
const wallWrap = $("[data-wall-wrap]");
const wallTrack = $("[data-wall-track]");
const tourWrap = $("[data-tour-wrap]");
const tourSteps = $$("[data-tour-step]");
const tourFigs = $$("[data-tour-fig]");
const bookbar = $("[data-bookbar]");
let bbForce = false; // true while a booking panel is on screen
let lastLit = -1, lastTour = -1;
let archT0Mobile = 60;

function layout() {
  const ht = $(".hero-top");
  if (ht && heroWrap) {
    const bottom = ht.getBoundingClientRect().bottom + window.scrollY;
    archT0Mobile = clamp((bottom + 18) / window.innerHeight, 0.3, 0.75) * 100;
  }
  if (wallWrap && wallTrack) {
    if (root.classList.contains("is-wide")) {
      const dist = Math.max(0, wallTrack.scrollWidth - window.innerWidth + 8);
      wallWrap.style.height = `${dist + window.innerHeight * 1.05}px`;
      wallWrap.dataset.dist = String(dist);
    } else { wallWrap.style.height = ""; wallTrack.style.transform = ""; }
  }
}

function frame() {
  const y = window.scrollY, vh = window.innerHeight;
  header?.classList.toggle("is-stuck", y > 16);
  bookbar?.classList.toggle("is-hidden", bbForce || y < vh * 0.55);

  if (heroWrap && heroArch && root.classList.contains("is-scrub")) {
    const wrapH = heroWrap.offsetHeight;
    const p = clamp(y / (vh * 0.95));
    const e = easeOut(p);
    const mobile = window.innerWidth <= 860;
    heroWrap.style.setProperty("--p", p.toFixed(4));
    heroArch.style.setProperty("--arch-x", `${lerp(mobile ? 15 : 37, 0, e).toFixed(2)}%`);
    heroArch.style.setProperty("--arch-t", `${lerp(mobile ? archT0Mobile : 24, 0, e).toFixed(2)}%`);
    const q = clamp((y - vh * 0.8) / (vh * 1.4));
    heroWrap.style.setProperty("--q", q.toFixed(3));
    const lit = Math.floor(q * words.length * 1.08);
    if (lit !== lastLit) { words.forEach((w, i) => w.classList.toggle("is-lit", i < lit)); lastLit = lit; }
    header?.classList.toggle("on-dark", p > 0.55 && y < wrapH - vh * 0.7);
  } else if (heroWrap) {
    header?.classList.remove("on-dark");
  }

  if (wallWrap && wallTrack && root.classList.contains("is-wide")) {
    const dist = Number(wallWrap.dataset.dist ?? 0);
    const top = wallWrap.getBoundingClientRect().top;
    const prog = clamp(-top / Math.max(1, wallWrap.offsetHeight - vh));
    wallTrack.style.transform = `translate3d(${(-prog * dist).toFixed(1)}px,0,0)`;
  }

  if (tourWrap && tourSteps.length && root.classList.contains("is-wide")) {
    const top = tourWrap.getBoundingClientRect().top;
    const prog = clamp(-top / Math.max(1, tourWrap.offsetHeight - vh), 0, 0.999);
    const idx = Math.floor(prog * tourSteps.length);
    if (idx !== lastTour) {
      tourSteps.forEach((s, i) => s.classList.toggle("is-on", i === idx));
      tourFigs.forEach((f, i) => f.classList.toggle("is-on", i === idx));
      lastTour = idx;
    }
  } else if (lastTour !== -2 && tourSteps.length) {
    tourSteps.forEach((s) => s.classList.remove("is-on"));
    tourFigs.forEach((f) => f.classList.remove("is-on"));
    lastTour = -2;
  }
}
let ticking = false;
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
window.addEventListener("scroll", onScroll, { passive: true });
lenis?.on("scroll", onScroll);
window.addEventListener("resize", () => { setModes(); layout(); lastTour = -1; onScroll(); });
mqReduce.addEventListener("change", () => { setModes(); layout(); onScroll(); });
window.addEventListener("load", () => { layout(); frame(); });
layout(); frame();

/* hide the floating Book bar while a booking panel is already on screen */
if (bookbar) {
  const watch = $$("[data-hide-bookbar]");
  const live = new Set<Element>();
  const bio = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
    bbForce = live.size > 0;
    onScroll();
  }, { threshold: 0.2 });
  watch.forEach((w) => bio.observe(w));
}

/* ---------- gallery lightbox ---------- */
const lb = $<HTMLDialogElement>("[data-lb]");
if (lb) {
  const items = $$<HTMLButtonElement>("[data-lb-open]");
  const img = $<HTMLImageElement>("img", lb)!;
  const cap = $("figcaption", lb)!;
  let cur = 0, opener: HTMLElement | null = null;
  const show = (i: number) => {
    cur = (i + items.length) % items.length;
    const b = items[cur];
    img.src = b.dataset.src ?? "";
    img.alt = b.dataset.alt ?? "";
    cap.textContent = b.dataset.cap ?? "";
  };
  items.forEach((b, i) => b.addEventListener("click", () => { opener = b; show(i); lb.showModal(); lenis?.stop(); }));
  $("[data-lb-close]", lb)?.addEventListener("click", () => lb.close());
  $("[data-lb-prev]", lb)?.addEventListener("click", () => show(cur - 1));
  $("[data-lb-next]", lb)?.addEventListener("click", () => show(cur + 1));
  lb.addEventListener("close", () => { lenis?.start(); opener?.focus(); });
  lb.addEventListener("click", (e) => { if (e.target === lb || (e.target as HTMLElement).classList.contains("lb-inner")) lb.close(); });
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
}
