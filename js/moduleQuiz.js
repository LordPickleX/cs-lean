// Quiz de fin de module : une question par thème, complétée au hasard.
import { questions } from "./data/questions.js";
import { questionCard } from "./quiz.js";
import { shuffle } from "./util.js";
import { store } from "./storage.js";

export function mountModuleQuiz(el, moduleId, themeIds, total = 6) {
  const box = el.querySelector("[data-quiz]");
  const end = el.querySelector("[data-quiz-end]");
  let score = 0, answered = 0, picked = [];

  function start() {
    score = 0; answered = 0;
    const byTheme = [];
    themeIds.forEach((t) => {
      const q = shuffle(questions.filter((x) => x.theme === t && !byTheme.includes(x)))[0];
      if (q) byTheme.push(q);
    });
    const rest = shuffle(questions.filter((q) => themeIds.includes(q.theme) && !byTheme.includes(q)));
    picked = shuffle([...byTheme, ...rest].slice(0, Math.max(total, byTheme.length)));
    box.innerHTML = ""; end.innerHTML = "";
    picked.forEach((q, i) => {
      const card = questionCard(q, {
        index: i, total: picked.length,
        onAnswer: (ok) => {
          store.recordAnswer(q.id, ok);
          score += ok; answered += 1;
          if (answered === picked.length) finish();
        },
      });
      box.append(card.el);
    });
  }
  function finish() {
    store.saveModuleQuiz(moduleId, score, picked.length);
    end.innerHTML = `
      <span class="${score >= picked.length * 0.6 ? "result-ok" : "result-ko"} pop" style="font-size:1.1rem">Score : ${score} / ${picked.length}</span>
      <button class="btn btn-ghost btn-sm" data-again>Nouvelles questions</button>`;
    end.querySelector("[data-again]").addEventListener("click", start);
  }
  start();
}
