export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function html(strings, ...vals) {
  return strings.reduce((acc, s, i) => acc + s + (i < vals.length ? vals[i] : ""), "");
}

// Prépare un canvas net sur écrans haute densité ; renvoie le contexte et la taille logique.
// Safari < 16 (iOS 15) n'a pas roundRect : version simplifiée.
if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) {
    const rad = Math.max(0, Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + rad, y); this.arcTo(x + w, y, x + w, y + h, rad); this.arcTo(x + w, y + h, x, y + h, rad);
    this.arcTo(x, y + h, x, y, rad); this.arcTo(x, y, x + w, y, rad); this.closePath(); return this;
  };
}

// Le canvas est dessiné en coordonnées logiques (width × height) mais sa mémoire d'image suit la taille
// réellement affichée × la densité de l'écran : un pixel dessiné = un pixel physique, donc un rendu net
// (sur un écran large, le canvas est étiré ; sur iPhone, la densité est de 3).
export function setupCanvas(canvas, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.style.aspectRatio = `${width} / ${height}`;
  const shown = canvas.getBoundingClientRect().width || canvas.parentElement?.clientWidth || width;
  const scale = Math.min(4, Math.max(1, (shown * dpr) / width));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  return ctx;
}

// N'anime un élément que lorsqu'il est visible (économie de batterie sur mobile).
export function whenVisible(el, onShow, onHide) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? onShow() : onHide?.()));
  }, { threshold: 0.05 });
  io.observe(el);
  // Quand on quitte la page, l'élément est retiré du DOM : on coupe l'animation pour ne pas
  // laisser tourner des boucles en arrière-plan (cause de ralentissements sur mobile).
  const watch = setInterval(() => { if (!el.isConnected) { clearInterval(watch); io.disconnect(); onHide?.(); } }, 1000);
  return () => { clearInterval(watch); io.disconnect(); };
}

export const fmt = (n, d = 1) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: 0 });
