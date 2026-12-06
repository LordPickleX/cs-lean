// Progression locale (navigateur) — aucune donnée n'est envoyée.
const KEY = "lss-progress-v1";

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let state = Object.assign({ sections: {}, quizzes: {}, wrong: {}, exams: [] }, load());

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stockage plein ou désactivé */ }
}

export const store = {
  markSection(moduleId, sectionId) {
    const s = (state.sections[moduleId] ||= []);
    if (!s.includes(sectionId)) { s.push(sectionId); save(); }
  },
  seenSections(moduleId) { return state.sections[moduleId] || []; },

  // Dernier module (et dernière section) consultés : pour « Continuer le parcours ».
  setLast(m, s, t) { state.last = { m, s, t, at: Date.now() }; save(); },
  last() { return state.last || null; },

  // Mémorise les questions ratées pour la révision ciblée.
  recordAnswer(qid, correct) {
    if (correct) delete state.wrong[qid];
    else state.wrong[qid] = (state.wrong[qid] || 0) + 1;
    save();
  },
  wrongIds() { return Object.keys(state.wrong); },

  saveModuleQuiz(moduleId, score, total) {
    const prev = state.quizzes[moduleId];
    if (!prev || score / total >= prev.score / prev.total) state.quizzes[moduleId] = { score, total };
    save();
  },
  moduleQuiz(moduleId) { return state.quizzes[moduleId]; },

  saveExam(entry) { state.exams.unshift(entry); state.exams = state.exams.slice(0, 20); save(); },
  exams() { return state.exams; },

  reset() { state = { sections: {}, quizzes: {}, wrong: {}, exams: [] }; save(); },
};
