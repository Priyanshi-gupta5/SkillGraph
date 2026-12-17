'use strict';

const SKILLS = {
  python: ['Python', ['python'], [], 25, 'Build a command-line tool that cleans messy CSV files.'],
  ds: ['Data Structures', ['data structures', 'algorithms'], ['python'], 30, 'Solve 50 problems and write up the patterns you found.'],
  git: ['Git', ['git', 'github'], [], 5, 'Publish a repo with a clean, readable commit history.'],
  linux: ['Linux', ['linux', 'bash', 'shell'], [], 10, 'Automate backups with a shell script and cron.'],
  sql: ['SQL', ['sql', 'mysql', 'postgres', 'postgresql'], [], 15, 'Analyze a public dataset using joins and window functions.'],
  stats: ['Statistics', ['statistics', 'probability', 'hypothesis testing'], [], 20, 'Run and write up an A/B test analysis.'],
  pandas: ['Pandas', ['pandas', 'numpy'], ['python'], 12, 'Publish an exploratory notebook on a Kaggle dataset.'],
  viz: ['Data Visualization', ['tableau', 'power bi', 'matplotlib', 'data visualization'], ['pandas'], 10, 'Build an interactive dashboard with a clear story.'],
  ml: ['Machine Learning', ['machine learning', 'scikit-learn', 'sklearn'], ['pandas', 'stats'], 35, 'Predict customer churn end to end, with an honest evaluation.'],
  dl: ['Deep Learning', ['deep learning', 'neural network', 'neural networks'], ['ml'], 30, 'Train an image classifier and explain its mistakes.'],
  pytorch: ['PyTorch', ['pytorch', 'tensorflow'], ['dl'], 20, 'Re-implement a small paper and compare results.'],
  nlp: ['NLP', ['nlp', 'natural language processing', 'embeddings', 'transformers'], ['dl'], 25, 'Build semantic search over your own notes.'],
  docker: ['Docker', ['docker', 'containers'], ['linux'], 10, 'Containerize an app with docker compose.'],
  mlops: ['MLOps', ['mlops', 'mlflow', 'model deployment'], ['ml', 'docker'], 20, 'Deploy a model behind an API with basic monitoring.'],
  html: ['HTML/CSS', ['html', 'css', 'tailwind'], [], 15, 'Clone a landing page that works on phones.'],
  js: ['JavaScript', ['javascript', 'js', 'es6'], ['html'], 25, 'Build a to-do app without any framework.'],
  ts: ['TypeScript', ['typescript'], ['js'], 12, 'Port a JavaScript project to TypeScript.'],
  react: ['React', ['react', 'redux', 'next.js'], ['js'], 25, 'Build a data-driven dashboard in React.'],
  node: ['Node.js', ['node.js', 'node', 'express'], ['js'], 18, 'Create a REST API with login and authorization.'],
  api: ['REST APIs', ['rest', 'rest api', 'fastapi', 'flask', 'django'], ['python'], 12, 'Design and document a CRUD API.'],
  db: ['Database Design', ['mongodb', 'database design', 'orm'], ['sql'], 15, 'Model a multi-table schema with indexes.'],
  aws: ['Cloud (AWS)', ['aws', 'azure', 'gcp', 'cloud'], ['linux'], 20, 'Deploy an app on the AWS free tier.'],
  sysd: ['System Design', ['system design', 'scalable', 'microservices'], ['api', 'db'], 25, 'Write a design doc for a URL shortener.'],
  test: ['Testing', ['testing', 'pytest', 'jest', 'unit tests'], ['git'], 8, 'Raise an existing project to 80% test coverage.']
};

const JOBS = {
  'Data Scientist': ['python', 'sql', 'stats', 'pandas', 'ml', 'dl', 'viz', 'git'],
  'Data Analyst': ['sql', 'python', 'pandas', 'stats', 'viz', 'git'],
  'ML Engineer': ['python', 'ml', 'dl', 'pytorch', 'mlops', 'docker', 'aws', 'test', 'git'],
  'NLP Engineer': ['python', 'nlp', 'pytorch', 'ml', 'docker', 'api', 'git'],
  'Frontend Developer': ['html', 'js', 'ts', 'react', 'test', 'api', 'git'],
  'Backend Developer': ['node', 'sql', 'api', 'db', 'docker', 'aws', 'sysd', 'test', 'git']
};

const SAMPLE = 'Priya Sen, B.Tech Computer Science, 3rd year\nProjects: Movie recommender using Python, pandas and numpy. Built a Flask API for a campus events app. Visualized exam results with matplotlib.\nSkills: Python, SQL (MySQL), Git, HTML, CSS, basic statistics\nInterests: machine learning, Linux';

const STORAGE_KEYS = {
  cv: 'skillgraph_cv',
  job: 'skillgraph_job',
  analyzed: 'skillgraph_analyzed',
  theme: 'skillgraph_theme'
};

const THEME_CYCLE = ['auto', 'light', 'dark'];
const THEME_LABELS = { auto: 'Theme: Auto', light: 'Theme: Light', dark: 'Theme: Dark' };

const $ = (id) => document.getElementById(id);

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage restrictions.
  }
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findMatchedSkills(text) {
  const lower = text.toLowerCase();
  const matched = new Set();
  for (const id in SKILLS) {
    const aliases = SKILLS[id][1];
    if (aliases.some((alias) => new RegExp('(^|[^a-z0-9+#.])' + escapeRegExp(alias) + '($|[^a-z0-9+#])').test(lower))) {
      matched.add(id);
    }
  }
  return matched;
}

function collectGraphNodes(req) {
  const nodes = new Set();
  function add(id) {
    if (nodes.has(id)) return;
    nodes.add(id);
    SKILLS[id][2].forEach(add);
  }
  req.forEach(add);
  return nodes;
}

function renderGraph(nodes, have, req, lvl) {
  const cols = {};
  [...nodes].forEach((id) => {
    (cols[lvl[id]] = cols[lvl[id]] || []).push(id);
  });

  const W = 134;
  const H = 34;
  const GX = 56;
  const GY = 14;
  const pos = {};
  const nc = Object.keys(cols).length;
  const mx = Math.max(...Object.values(cols).map((c) => c.length));
  const tw = nc * (W + GX) - GX + 20;
  const th = mx * (H + GY) + 10;

  Object.entries(cols).forEach(([l, col]) => {
    const off = (th - col.length * (H + GY)) / 2;
    col.forEach((id, k) => {
      pos[id] = [10 + Number(l) * (W + GX), off + k * (H + GY) + 5];
    });
  });

  let edges = '';
  let nodeMarkup = '';

  nodes.forEach((id) => {
    SKILLS[id][2].forEach((parent) => {
      const [x1, y1] = pos[parent];
      const [x2, y2] = pos[id];
      const mxp = (x1 + W + x2) / 2;
      edges += `<path class="edge${have.has(id) ? '' : ' hot'}" d="M${x1 + W} ${y1 + H / 2}C${mxp} ${y1 + H / 2} ${mxp} ${y2 + H / 2} ${x2} ${y2 + H / 2}"/>`;
    });
  });

  nodes.forEach((id) => {
    const [x, y] = pos[id];
    const cls = `n ${have.has(id) ? 'have' : 'miss'}${req.includes(id) ? '' : ' base'}`;
    nodeMarkup += `<g class="${cls}"><title>${SKILLS[id][0]}: ${SKILLS[id][3]} h</title><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="8"/><text x="${x + W / 2}" y="${y + H / 2 + 4}" text-anchor="middle">${SKILLS[id][0]}</text></g>`;
  });

  $('graph').innerHTML = `<svg width="${tw}" height="${th}" viewBox="0 0 ${tw} ${th}" role="img" aria-label="Skill dependency graph">${edges}${nodeMarkup}</svg>`;
}

function renderRoadmap(todo, have, req) {
  $('road').innerHTML = todo.map((id) => {
    const isFoundation = !req.includes(id);
    const deps = SKILLS[id][2].filter((p) => !have.has(p)).map((p) => SKILLS[p][0]);
    return `<li class="${isFoundation ? 'f' : ''}"><h3>${SKILLS[id][0]}</h3><div class="m">${SKILLS[id][3]} hours${isFoundation ? ' · foundation for later skills' : ''}${deps.length ? ' · after ' + deps.join(', ') : ''}</div><p><b>Prove it:</b> ${SKILLS[id][4]}</p></li>`;
  }).join('') || '<li class="f"><h3>You’re ready</h3><p>Polish your resume and start applying.</p></li>';
}

function analyze(shouldScroll = true) {
  const cvEl = $('cv');
  const jobEl = $('job');
  const text = cvEl.value.trim();

  if (!text) {
    cvEl.focus();
    cvEl.placeholder = 'Add some resume text first, or load the sample.';
    return;
  }

  const have = findMatchedSkills(text);
  const req = JOBS[jobEl.value];
  const nodes = collectGraphNodes(req);

  const lvl = {};
  const getLevel = (id) => lvl[id] ?? (lvl[id] = SKILLS[id][2].length ? 1 + Math.max(...SKILLS[id][2].map(getLevel)) : 0);
  [...nodes].forEach(getLevel);

  const got = req.filter((id) => have.has(id));
  const miss = req.filter((id) => !have.has(id));
  const pct = Math.round((got.length / req.length) * 100);

  $('sc').textContent = pct + '%';
  $('bar').style.width = pct + '%';
  $('sm').textContent = `You match ${got.length} of ${req.length} skills for ${jobEl.value}.`;

  const todo = [...nodes].filter((id) => !have.has(id)).sort((a, b) => lvl[a] - lvl[b] || SKILLS[a][3] - SKILLS[b][3]);
  const hrs = todo.reduce((sum, id) => sum + SKILLS[id][3], 0);
  $('hrs').textContent = todo.length
    ? `About ${hrs} hours of learning, or ${Math.ceil(hrs / 10)} weeks at 10 hours a week.`
    : 'Nothing left to learn. Start applying.';

  $('chips').innerHTML =
    got.map((id) => `<span class="chip h">${SKILLS[id][0]}</span>`).join('') +
    miss.map((id) => `<span class="chip m">${SKILLS[id][0]}</span>`).join('');

  renderGraph(nodes, have, req, lvl);
  renderRoadmap(todo, have, req);

  writeStorage(STORAGE_KEYS.cv, cvEl.value);
  writeStorage(STORAGE_KEYS.job, jobEl.value);
  writeStorage(STORAGE_KEYS.analyzed, '1');

  $('out').hidden = false;
  if (shouldScroll) {
    $('out').scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }
}

function applyTheme(mode) {
  if (mode === 'light' || mode === 'dark') {
    document.documentElement.setAttribute('data-theme', mode);
    writeStorage(STORAGE_KEYS.theme, mode);
  } else {
    document.documentElement.removeAttribute('data-theme');
    removeStorage(STORAGE_KEYS.theme);
  }
  const btn = $('theme-toggle');
  if (btn) {
    btn.textContent = THEME_LABELS[mode] || THEME_LABELS.auto;
  }
}

function init() {
  const jobEl = $('job');
  const cvEl = $('cv');

  Object.keys(JOBS).forEach((role) => jobEl.add(new Option(role)));

  const savedTheme = readStorage(STORAGE_KEYS.theme);
  applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'auto');

  const savedJob = readStorage(STORAGE_KEYS.job);
  if (savedJob && Object.prototype.hasOwnProperty.call(JOBS, savedJob)) {
    jobEl.value = savedJob;
  }

  const savedCv = readStorage(STORAGE_KEYS.cv);
  if (savedCv) {
    cvEl.value = savedCv;
    if (readStorage(STORAGE_KEYS.analyzed) === '1') {
      analyze(false);
    }
  }

  $('theme-toggle').addEventListener('click', () => {
    const current = readStorage(STORAGE_KEYS.theme) || 'auto';
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(current) + 1) % THEME_CYCLE.length];
    applyTheme(next);
  });

  cvEl.addEventListener('input', () => {
    writeStorage(STORAGE_KEYS.cv, cvEl.value);
  });

  cvEl.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      analyze(true);
    }
  });

  jobEl.addEventListener('change', () => {
    writeStorage(STORAGE_KEYS.job, jobEl.value);
    if (!$('out').hidden && cvEl.value.trim()) {
      analyze(false);
    }
  });

  $('go').addEventListener('click', () => analyze(true));

  $('sample').addEventListener('click', () => {
    cvEl.value = SAMPLE;
    jobEl.value = 'Data Scientist';
    analyze(true);
  });

  $('clear').addEventListener('click', () => {
    cvEl.value = '';
    $('out').hidden = true;
    removeStorage(STORAGE_KEYS.cv);
    removeStorage(STORAGE_KEYS.analyzed);
    cvEl.focus();
  });
}

document.addEventListener('DOMContentLoaded', init);
