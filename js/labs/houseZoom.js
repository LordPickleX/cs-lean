// Maison du Lean illustrative avec zoom animé sur un pilier (jat ou jidoka).
import { houseSVG } from "../house.js";
import { esc, reducedMotion } from "../util.js";

const FULL = [0, 0, 640, 430];
const CFG = {
  jat: {
    vb: [20, 112, 440, 296], side: "right", label: "le pilier juste-à-temps",
    notes: [
      ["1 · Éliminer les 3M", "gaspillage, surcharge, irrégularité"],
      ["2 · Takt time", "caler la production sur le rythme du client"],
      ["3 · Kanban", "un signal visuel tire le flux"],
    ],
    base: ["Sur la base de l'heijunka", "lisser la production"],
  },
  jidoka: {
    vb: [180, 112, 440, 296], side: "left", label: "le pilier jidoka",
    notes: [
      ["Genchi genbutsu", "aller voir sur le terrain"],
      ["Andon", "signaler, arrêter au premier défaut"],
      ["Poka-yoke", "rendre l'erreur impossible"],
    ],
    base: ["Sur la base de la standardisation", "des tâches et des processus"],
  },
};

export function mountHouseZoom(root, zone) {
  const c = CFG[zone];
  let zoomed = false, anim = null, vb = [...FULL];
  root.classList.add("house-zoom");
  root.innerHTML = `
    <div class="hz-svg" role="button" tabindex="0" aria-pressed="false" aria-label="Zoomer sur ${c.label}">${houseSVG({ highlight: zone, still: true })}
      <span class="hz-hint" aria-hidden="true">🔍 Touche la maison pour zoomer</span></div>
    <div class="hz-actions"><button class="btn btn-primary btn-sm" data-zoom>🔍 Zoomer sur ${c.label}</button></div>`;
  const svg = root.querySelector("svg");
  // Annotations, visibles seulement une fois zoomé.
  const right = c.side === "right";
  const ax = right ? 246 : 394, lx0 = right ? 224 : 416, anchor = right ? "start" : "end";
  let notes = `<g class="hz-notes" opacity="0">`;
  c.notes.forEach(([a, b], i) => {
    const y = 211 + i * 36;
    notes += `<path d="M${lx0} ${y}H${ax + (right ? -6 : 6)}" stroke="#F2B134" stroke-width="2"/>
      <text x="${ax}" y="${y - 2}" text-anchor="${anchor}" font-family="Poppins" font-weight="700" font-size="12.5" fill="var(--heading)">${esc(a)}</text>
      <text x="${ax}" y="${y + 12}" text-anchor="${anchor}" font-family="Inter" font-size="10.5" fill="var(--text-2)">${esc(b)}</text>`;
  });
  notes += `<path d="M${lx0} 372H${ax + (right ? -6 : 6)}" stroke="#F2B134" stroke-width="2"/>
    <text x="${ax}" y="370" text-anchor="${anchor}" font-family="Poppins" font-weight="700" font-size="12.5" fill="var(--heading)">${esc(c.base[0])}</text>
    <text x="${ax}" y="384" text-anchor="${anchor}" font-family="Inter" font-size="10.5" fill="var(--text-2)">${esc(c.base[1])}</text></g>`;
  svg.insertAdjacentHTML("beforeend", notes);
  // Éléments à effacer pendant le zoom : tout ce qui n'appartient pas au pilier ni à sa base.
  const keepBase = zone === "jat" ? "heijunka" : "standard";
  const others = [...svg.children].filter((g) => g.tagName === "g" && !g.classList.contains("hz-notes")
    && g.dataset.col !== zone && g.dataset.zone !== keepBase);
  const noteG = svg.querySelector(".hz-notes");
  const baseG = svg.querySelector(`[data-zone="${keepBase}"]`);
  const setVB = (v) => svg.setAttribute("viewBox", v.map((x) => x.toFixed(1)).join(" "));
  svg.style.aspectRatio = "640 / 430";

  function toggle() {
    zoomed = !zoomed;
    const from = [...vb], to = zoomed ? c.vb : FULL, t0 = performance.now(), dur = reducedMotion() ? 1 : 650;
    others.forEach((g) => { g.style.transition = "opacity .4s"; g.style.opacity = zoomed ? "0" : ""; });
    if (baseG) { baseG.style.transition = "opacity .4s"; baseG.style.opacity = zoomed ? "1" : ""; }
    noteG.style.transition = "opacity .4s"; noteG.setAttribute("opacity", "1"); noteG.style.opacity = zoomed ? "1" : "0";
    cancelAnimationFrame(anim);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      vb = from.map((f, i) => f + (to[i] - f) * e); setVB(vb);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
    root.querySelector("[data-zoom]").textContent = zoomed ? "↩ Revoir toute la maison" : `🔍 Zoomer sur ${c.label}`;
    const box = root.querySelector(".hz-svg");
    box.setAttribute("aria-pressed", zoomed); box.classList.toggle("zoomed", zoomed);
    root.querySelector(".hz-hint").hidden = zoomed;
  }
  root.querySelector("[data-zoom]").addEventListener("click", toggle);
  const box = root.querySelector(".hz-svg");
  box.addEventListener("click", toggle);
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
}
