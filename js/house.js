// La Maison du Lean, disposée comme dans le cours (d'après la maison du TPS).
// Chaque zone et chaque élément est cliquable.
import { findModule } from "./data/course.js";
import { tools } from "./data/tools.js";
import { esc } from "./util.js";

const COLS = [
  { zone: "jat", x: 40, w: 190, fill: "#1ABC9C", ink: "#fff", title: "JUSTE-À-TEMPS",
    items: [["Muda · Muri · Mura", "3m"], ["Takt time", "takt"], ["Kanban", "kanban"]] },
  { zone: "coeur", x: 240, w: 160, fill: "#E3F7F2", ink: "#2F4858", stroke: "#2F4858", title: "CŒUR",
    items: [["Thinking People System", "tps-people"], ["5 pourquoi", "5-pourquoi"], ["5S", "5s"]] },
  { zone: "jidoka", x: 410, w: 190, fill: "#2F4858", ink: "#fff", title: "JIDOKA",
    items: [["Genchi genbutsu", "genchi"], ["Andon", "andon"], ["Poka-yoke", "poka-yoke"]] },
];
const BASE = [
  { zone: "heijunka", x: 40, w: 190, fill: "#1ABC9C", title: "HEIJUNKA", sub: "lisser la production", tool: "heijunka" },
  { zone: "kaizen", x: 240, w: 160, fill: "#2F4858", title: "KAIZEN", sub: "amélioration continue", tool: "kaizen" },
  { zone: "standard", x: 410, w: 190, fill: "#1ABC9C", title: "STANDARDISATION", sub: "des tâches et des processus", tool: "standard" },
];

const toolModuleAvailable = (id) => findModule(tools.find((t) => t.id === id)?.m)?.status === "available";

export function houseSVG({ highlight, still = false } = {}) {
  // still : maison purement illustrative (aucune zone cliquable, aucun effet au survol).
  const zc = (attrs) => (still ? "" : attrs);
  const dot = (id, x, y) => (toolModuleAvailable(id) ? `<circle cx="${x}" cy="${y}" r="4.5" fill="#F2B134" stroke="#fff" stroke-width="1.5"/>` : "");
  const dim = (z) => (highlight && highlight !== z ? ' opacity=".35"' : "");
  let s = `<svg viewBox="0 0 640 430" role="group" aria-label="La Maison du Lean">
    <!-- Cheminée et toit -->
    <g data-zone="toit" ${zc('class="house-zone" tabindex="0" role="button" aria-label="Toit : qualité, coût, délai"')}${dim("toit")}>
      <rect x="486" y="14" width="44" height="8" fill="#2F4858"/><rect x="494" y="20" width="28" height="30" fill="#2F4858"/>
      <path d="M70 48 H570 L600 122 H40 Z" fill="#2F4858"/>
      <text x="320" y="84" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="19" fill="#fff">Qualité · Coût · Délai</text>
      <text x="320" y="106" text-anchor="middle" font-family="Inter" font-size="13" fill="#fff" opacity=".9">Sécurité · Environnement</text>
    </g>`;
  COLS.forEach((c) => {
    const cx = c.x + c.w / 2;
    s += `<g data-col="${c.zone}"${dim(c.zone)}>
      <g data-zone="${c.zone}" ${zc(`class="house-zone" tabindex="0" role="button" aria-label="${esc(c.title)}"`)}>
        <rect x="${c.x}" y="132" width="${c.w}" height="196" rx="3" fill="${c.fill}" ${c.stroke ? `stroke="${c.stroke}" stroke-width="1.5"` : ""}/>
        <text x="${cx}" y="178" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="16" fill="${c.ink}">${c.title}</text>
      </g>
      ${c.items.map(([label, tool], i) => `
        <g data-tool="${tool}" ${zc(`class="house-item" tabindex="0" role="link" aria-label="${esc(label)}"`)}>
          <rect x="${c.x + 8}" y="${196 + i * 36}" width="${c.w - 16}" height="30" rx="6" fill="transparent"/>
          ${label.length > 18
            ? `<text x="${cx}" y="${208 + i * 36}" text-anchor="middle" font-family="Inter" font-size="12.5" font-weight="500" fill="${c.ink}">${esc(label.slice(0, label.lastIndexOf(" ")))}<tspan x="${cx}" dy="15">${esc(label.slice(label.lastIndexOf(" ") + 1))}</tspan></text>`
            : `<text x="${cx}" y="${216 + i * 36}" text-anchor="middle" font-family="Inter" font-size="14" font-weight="500" fill="${c.ink}">${esc(label)}</text>`}
          ${dot(tool, c.x + 14, (label.length > 18 ? 210 : 211) + i * 36)}
        </g>`).join("")}
    </g>`;
  });
  BASE.forEach((b) => {
    const cx = b.x + b.w / 2;
    s += `<g data-zone="${b.zone}" data-tool="${b.tool}" ${zc(`class="house-zone" tabindex="0" role="button" aria-label="${esc(b.title)}"`)}${dim(b.zone)}>
      <rect x="${b.x}" y="338" width="${b.w}" height="70" rx="3" fill="${b.fill}"/>
      <text x="${cx}" y="368" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="15" fill="#fff">${b.title}</text>
      <text x="${cx}" y="390" text-anchor="middle" font-family="Inter" font-size="12" fill="#fff" opacity=".92">${b.sub}</text>
      ${dot(b.tool, b.x + 14, 350)}
    </g>`;
  });
  s += `</svg>`;
  return s;
}

// Branche les clics : onZone(zoneId), onTool(toolId).
export function bindHouse(root, { onZone, onTool }) {
  const fire = (el) => {
    if (el.classList.contains("house-item")) onTool?.(el.dataset.tool);
    else onZone?.(el.dataset.zone);
  };
  root.querySelectorAll(".house-zone, .house-item").forEach((el) => {
    el.addEventListener("click", (e) => { e.stopPropagation(); fire(el); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire(el); } });
  });
}

export const houseLegend = `<div class="house-legend"><span><i style="background:#F2B134"></i>module interactif disponible</span><span>Clique sur une zone ou un élément pour ouvrir sa fiche</span></div>`;
