/**
 * 教师人格测试 — 应用主逻辑
 */
(function () {
var T = window.TeacherTest;
var DIMENSIONS_META = T.DIMENSIONS_META;
var DIMENSION_ORDER = T.DIMENSION_ORDER;
var QUESTIONS = T.QUESTIONS;
var TYPES = T.TYPES;
var MATCH_PATTERNS = T.MATCH_PATTERNS;
var DIMENSION_EXPLAIN = T.DIMENSION_EXPLAIN;
var SPECIAL_QUESTIONS = T.SPECIAL_QUESTIONS;

/* ============ State ============ */
const app = { shuffledQuestions: [], answers: {}, specialAnswers: {}, icuTriggered: false };

/* ============ DOM refs ============ */
const screens = {
  intro: document.getElementById('intro'),
  test: document.getElementById('test'),
  result: document.getElementById('result')
};
const questionList = document.getElementById('questionList');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const submitBtn = document.getElementById('submitBtn');
const testHint = document.getElementById('testHint');

/* ============ Navigation ============ */
function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle('active', key === name);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============ Shuffle ============ */
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ============ Questions ============ */
function renderQuestions() {
  questionList.innerHTML = '';
  // helper: render options with shuffled order
  function renderOptions(name, options, answerMap) {
    const shuffled = shuffle(options);
    return shuffled.map((o, i) => {
      const code = ['A', 'B', 'C'][i];
      const checked = answerMap[name] === o.value ? 'checked' : '';
      return `<label class="option">
        <input type="radio" name="${name}" value="${o.value}" ${checked}/>
        <div class="option-code">${code}</div>
        <div>${o.label}</div>
      </label>`;
    }).join('');
  }

  // Render special question 1 (gate question) first
  const sp1 = SPECIAL_QUESTIONS[0];
  const spArticle = document.createElement('article');
  spArticle.className = 'question question-special';
  spArticle.innerHTML = `
    <div class="question-meta">
      <div class="badge" style="background:#fff0f0;border-color:#f0d0d0;color:#c06a4f">🔮 灵魂拷问</div>
    </div>
    <div class="question-title">${sp1.text}</div>
    <div class="options">${renderOptions(sp1.id, sp1.options, app.specialAnswers)}</div>`;
  questionList.appendChild(spArticle);

  // Render normal questions
  app.shuffledQuestions.forEach((q, idx) => {
    const article = document.createElement('article');
    article.className = 'question';
    article.innerHTML = `
      <div class="question-meta">
        <div class="badge">第 ${idx + 1} 题</div>
        <div>${DIMENSIONS_META[q.dim].emoji} ${DIMENSIONS_META[q.dim].name}</div>
      </div>
      <div class="question-title">${q.text}</div>
      <div class="options">${renderOptions(q.id, q.options, app.answers)}</div>`;
    questionList.appendChild(article);
  });

  // Check if special question 2 should be rendered
  renderSpecialQ2();

  questionList.querySelectorAll('input[type="radio"]').forEach(input => {
    input.addEventListener('change', (e) => {
      const name = e.target.name;
      const val = Number(e.target.value);
      if (name.startsWith('sp')) {
        app.specialAnswers[name] = val;
        if (name === 'sp1') renderSpecialQ2();
      } else {
        app.answers[name] = val;
      }
      updateProgress();
    });
  });

  updateProgress();
}

function renderSpecialQ2() {
  // Remove existing sp2 if any
  const existing = questionList.querySelector('[data-sp2]');
  if (existing) existing.remove();

  // Only show sp2 if sp1 triggered
  if (app.specialAnswers['sp1'] === SPECIAL_QUESTIONS[0].triggerValue) {
    const sp2 = SPECIAL_QUESTIONS[1];
    const spArticle = document.createElement('article');
    spArticle.className = 'question question-special';
    spArticle.setAttribute('data-sp2', 'true');
    spArticle.innerHTML = `
      <div class="question-meta">
        <div class="badge" style="background:#fff0f0;border-color:#f0d0d0;color:#c06a4f">🔮 灵魂追问</div>
      </div>
      <div class="question-title">${sp2.text}</div>
      <div class="options">${shuffle(sp2.options).map((o, i) => {
        const code = ['A', 'B', 'C'][i];
        const checked = app.specialAnswers[sp2.id] === o.value ? 'checked' : '';
        return `<label class="option">
          <input type="radio" name="${sp2.id}" value="${o.value}" ${checked}/>
          <div class="option-code">${code}</div>
          <div>${o.label}</div>
        </label>`;
      }).join('')}</div>`;
    // Insert after the first special question
    const firstSpecial = questionList.querySelector('.question-special');
    if (firstSpecial && firstSpecial.nextSibling) {
      questionList.insertBefore(spArticle, firstSpecial.nextSibling);
    } else {
      questionList.appendChild(spArticle);
    }
    // Bind events on new inputs
    spArticle.querySelectorAll('input[type="radio"]').forEach(input => {
      input.addEventListener('change', (e) => {
        app.specialAnswers[e.target.name] = Number(e.target.value);
        updateProgress();
      });
    });
  }
}

function updateProgress() {
  const total = app.shuffledQuestions.length;
  const done = app.shuffledQuestions.filter(q => app.answers[q.id] !== undefined).length;
  // Special questions don't count toward progress bar but must be answered
  const spDone = app.specialAnswers['sp1'] !== undefined ? 1 : 0;
  const spNeeded = (app.specialAnswers['sp1'] === SPECIAL_QUESTIONS[0].triggerValue) ? 2 : 1;
  const spComplete = (spDone >= 1 && (spNeeded === 1 || app.specialAnswers['sp2'] !== undefined));
  progressBar.style.width = (total ? (done / total) * 100 : 0) + '%';
  progressText.textContent = `${done} / ${total}`;
  const complete = done === total && total > 0 && spComplete;
  submitBtn.disabled = !complete;
  testHint.textContent = complete
    ? '答完啦！看看你是哪种老师吧——'
    : '请作答全部题目~加油，还剩 ' + (total - done) + ' 道';
}

/* ============ Score & Match ============ */
function scoreToLevel(score) {
  return score <= 7 ? 'L' : score <= 11 ? 'M' : 'H';
}

function levelToNumber(level) {
  return { L: 1, M: 2, H: 3 }[level];
}

function checkICUTrigger() {
  const sp1 = SPECIAL_QUESTIONS[0];
  const sp2 = SPECIAL_QUESTIONS[1];
  return app.specialAnswers['sp1'] === sp1.triggerValue &&
         app.specialAnswers['sp2'] === sp2.triggerValue;
}

var MAX_DIM_SCORE = 15; // 5 questions × max 3

function compute() {
  const rawScores = {};
  const levels = {};
  DIMENSION_ORDER.forEach(d => (rawScores[d] = 0));
  QUESTIONS.forEach(q => (rawScores[q.dim] += Number(app.answers[q.id] || 0)));
  DIMENSION_ORDER.forEach(d => (levels[d] = scoreToLevel(rawScores[d])));
  const userVector = DIMENSION_ORDER.map(d => levelToNumber(levels[d]));

  const ranked = MATCH_PATTERNS.map(t => {
    const vec = t.p.split('').map(levelToNumber);
    let dist = 0, exact = 0;
    for (let i = 0; i < vec.length; i++) {
      const diff = Math.abs(userVector[i] - vec[i]);
      dist += diff;
      if (diff === 0) exact++;
    }
    const sim = Math.max(0, Math.round((1 - dist / 10) * 100));
    return { ...t, ...TYPES[t.code], dist, exact, sim };
  }).sort((a, b) => {
    if (a.dist !== b.dist) return a.dist - b.dist;
    if (b.exact !== a.exact) return b.exact - a.exact;
    return b.sim - a.sim;
  });

  const best = ranked[0];
  let finalType, modeKicker, badge, sub, secondaryType;

  // ICU hidden trigger
  app.icuTriggered = checkICUTrigger();
  if (app.icuTriggered) {
    finalType = TYPES['ICU'];
    modeKicker = '🔮 隐藏人格';
    badge = '职业倦怠指数 MAX · 隐藏触发';
    sub = '如果你没有这么累，你本来是——' + best.cn + '（' + best.code + '）';
    secondaryType = best;
  } else if (best.sim < 50) {
    finalType = TYPES['404'];
    modeKicker = '特殊人格';
    badge = `常规类型最高匹配仅 ${best.sim}%`;
    sub = '你太独特了——标准人格库装不下你。';
  } else {
    finalType = best;
    modeKicker = '你的教师人格';
    badge = `匹配度 ${best.sim}% · 命中 ${best.exact}/5 维`;
    sub = best.exact >= 4 ? '这个人格像是按你的模子刻的。'
        : best.exact >= 3 ? '匹配度很高，你大概会频频点头。'
        : '不是完美命中，但这是最接近你的画像。';
  }

  return { rawScores, levels, ranked, finalType, modeKicker, badge, sub, secondaryType };
}

/* ============ Result Render ============ */
function renderDimensions(result) {
  document.getElementById('dimList').innerHTML = DIMENSION_ORDER.map(d => {
    const level = result.levels[d];
    const pct = Math.round((result.rawScores[d] / MAX_DIM_SCORE) * 100);
    return `<div class="dim-item">
      <div class="dim-item-top">
        <div class="dim-item-name">${DIMENSIONS_META[d].emoji} ${DIMENSIONS_META[d].name}</div>
        <div class="dim-item-score">${level} · ${result.rawScores[d]}分</div>
      </div>
      <div class="dim-bar"><span style="width:${pct}%"></span></div>
      <p>${DIMENSION_EXPLAIN[d][level]}</p>
    </div>`;
  }).join('');
}

function renderOtherTypes(currentCode) { return;
  const container = document.getElementById('otherTypes');
  if (!container) return;
  const codes = MATCH_PATTERNS.map(m => m.code);
  container.innerHTML = codes.map(code => {
    const t = TYPES[code];
    if (!t) return '';
    const isCurrent = code === currentCode;
    return `<a href="#type/${code}" class="type-card${isCurrent ? ' type-card-active' : ''}" title="${t.cn}">
      <span class="type-card-emoji">${t.emoji}</span>
      <span class="type-card-code">${t.code}</span>
      <span class="type-card-cn">${t.cn}</span>
    </a>`;
  }).join('');
}

function copyShareText() { return; }

function renderResult() {
  const result = compute();
  const type = result.finalType;

  document.getElementById('resultModeKicker').textContent = result.modeKicker;
  document.getElementById('resultTypeName').textContent = `${type.code}（${type.cn}）`;
  document.getElementById('matchBadge').textContent = result.badge;
  document.getElementById('resultTypeSub').textContent = result.sub;
  document.getElementById('resultDesc').textContent = type.desc;

  // Avatar: try image, fallback to emoji
  const posterBox = document.getElementById('posterBox');
  posterBox.innerHTML = '';
  const img = new Image();
  img.src = type.avatar;
  img.alt = type.cn;
  img.className = 'type-avatar';
  img.onerror = () => {
    posterBox.innerHTML = `<div class="poster-emoji">${type.emoji}</div><div class="poster-caption">${type.intro}</div>`;
  };
  img.onload = () => {
    posterBox.innerHTML = '';
    posterBox.appendChild(img);
    const caption = document.createElement('div');
    caption.className = 'poster-caption';
    caption.textContent = type.intro;
    posterBox.appendChild(caption);
  };
  // Show emoji immediately as placeholder
  posterBox.innerHTML = `<div class="poster-emoji">${type.emoji}</div><div class="poster-caption">${type.intro}</div>`;

  document.getElementById('funNote').textContent =
    '每种人格都是好老师的不同模样。没有"正确"的教学风格——只有真实的你。\n\n谢谢你选择了这份职业，也谢谢你愿意在忙碌中停下来看看自己。你比你以为的，做得好多了。';

  renderDimensions(result);
  showScreen('result');
}

/* ============ Direct Link ============ */
function showDirect(code) {
  const type = TYPES[code];
  if (!type) return false;
  document.getElementById('resultModeKicker').textContent = '人格展示';
  document.getElementById('resultTypeName').textContent = `${type.code}（${type.cn}）`;
  document.getElementById('matchBadge').textContent = '直链预览 · 去测测你自己的教师人格';
  document.getElementById('resultTypeSub').textContent = type.intro;
  document.getElementById('resultDesc').textContent = type.desc;

  const posterBox = document.getElementById('posterBox');
  posterBox.innerHTML = `<div class="poster-emoji">${type.emoji}</div><div class="poster-caption">${type.intro}</div>`;

  document.getElementById('dimList').innerHTML =
    '<div style="color:var(--muted);font-size:14px;text-align:center;padding:20px 0">完成测试后可查看你的五维能量图谱</div>';
  document.getElementById('funNote').textContent =
    '每种人格都是好老师的不同模样。没有"正确"的教学风格——只有真实的你。';
  showScreen('result');
  return true;
}

/* ============ Start Test ============ */
function startTest() {
  app.answers = {};
  app.specialAnswers = {};
  app.icuTriggered = false;
  app.shuffledQuestions = shuffle(QUESTIONS);
  renderQuestions();
  showScreen('test');
}

/* ============ Init ============ */
document.getElementById('startBtn').addEventListener('click', startTest);
document.getElementById('backIntroBtn').addEventListener('click', () => showScreen('intro'));
document.getElementById('submitBtn').addEventListener('click', renderResult);
document.getElementById('restartBtn').addEventListener('click', startTest);
document.getElementById('toTopBtn').addEventListener('click', () => showScreen('intro'));

T.initPosterEvents(compute);

// Hash-based direct link
(function () {
  const match = location.hash.match(/^#type\/(.+)$/);
  if (match) showDirect(decodeURIComponent(match[1]));
})();
window.addEventListener('hashchange', () => {
  const match = location.hash.match(/^#type\/(.+)$/);
  if (match) showDirect(decodeURIComponent(match[1]));
});
})();
