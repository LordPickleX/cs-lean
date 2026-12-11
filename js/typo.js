// Typographie française : espace insécable fine avant ; : ! ? » et après «,
// pour qu'aucun de ces signes ne se retrouve seul en début de ligne ; un nombre ne se sépare pas de son unité.
// Appliqué à tout le texte affiché, y compris celui des labos rendus après coup.
const NNBSP = "\u202F";
const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "INPUT"]);
const BEFORE = /[ \u00A0]([;:!?\u00BB])/g;
const AFTER = /(\u00AB)[ \u00A0]/g;
// Un nombre reste collé à son unité (« 5,04 s », « 12 % ») et à ses milliers (« 25 200 »).
const UNIT = /(\d) (%|€|s|min|h|j)(?![\p{L}\d])/gu;
const THOUSANDS = /(\d) (\d{3})(?!\d)/g;

function fixText(node) {
  const v = node.nodeValue;
  if (!v || !/[;:!?\u00AB\u00BB]|\d /.test(v)) return;
  const nv = v.replace(BEFORE, NNBSP + "$1").replace(AFTER, "$1" + NNBSP)
    .replace(THOUSANDS, "$1" + NNBSP + "$2").replace(THOUSANDS, "$1" + NNBSP + "$2").replace(UNIT, "$1\u00A0$2");
  if (nv !== v) node.nodeValue = nv;
}

function fixTree(root) {
  if (root.nodeType === 3) { if (!SKIP.has(root.parentNode?.nodeName)) fixText(root); return; }
  if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest("script,style,code,pre,textarea") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) fixText(n);
}

export function startFrenchTypo(root = document.body) {
  fixTree(root);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "characterData") fixTree(m.target);
      else m.addedNodes.forEach(fixTree);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true });
}
