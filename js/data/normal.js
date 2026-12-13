// Outils statistiques : indicateurs descriptifs et loi normale centrée réduite.
export const pdf = (z) => 0.3989422804014327 * Math.exp(-z * z / 2);
// Abramowitz et Stegun 26.2.17 (erreur < 1e-7).
export function phi(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const p = pdf(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}
// Réciproque par dichotomie : z tel que phi(z) = p.
export function invPhi(p) {
  let lo = -9, hi = 9;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (phi(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// Niveau de sigma (court terme, décalage de 1,5 σ) ↔ DPMO.
export const dpmoFromSigma = (s) => (1 - phi(s - 1.5)) * 1e6;
export const sigmaFromDpmo = (d) => invPhi(1 - d / 1e6) + 1.5;

/* Indicateurs descriptifs */
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const sdev = (a, sample = true) => {
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - (sample ? 1 : 0)));
};
export function median(a) {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
// Quartile « inclusif » (méthode QUARTILE.INC d'Excel).
export function quartile(a, q) {
  const s = [...a].sort((x, y) => x - y), pos = (s.length - 1) * q, lo = Math.floor(pos);
  return s[lo] + (pos - lo) * ((s[lo + 1] ?? s[lo]) - s[lo]);
}
export function modes(a) {
  const c = new Map();
  a.forEach((x) => c.set(x, (c.get(x) || 0) + 1));
  const max = Math.max(...c.values());
  return max < 2 ? [] : [...c.keys()].filter((k) => c.get(k) === max).sort((x, y) => x - y);
}
