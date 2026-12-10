// Typographie française : espace insécable fine avant ; : ! ? » et après «,
// pour qu'aucun de ces signes ne se retrouve seul en début de ligne.
// Appliqué à tout le texte affiché, y compris celui des labos rendus après coup.
const NNBSP = " ";
const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "INPUT"]);
const BEFORE = /[  ]([;:!?»])/g;   // « mot : » → « mot : » insécable
const AFTER = /(«)[  ]/g;

function fixText(node) {
  const v = node.nodeValue;
  if (!v || !/[;:!?»«]/.test(v)) return;
  const nv = v.replace(BEFORE, NNBSP + "$1").replace(AFTER, "$1" + NNBSP);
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
