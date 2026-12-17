// Seed data loaded from local JSON files
let itemsData = [];
let centresData = [];
let rulesData = { ruleVersion: '2026.1', rules: [] };
let CURRENT_RULE_VERSION = '2026.1';

// localStorage keys
const PREFS_KEY = 'itt588.repairguide.v1.preferences';
const GUIDES_KEY = 'itt588.repairguide.v1.guides';
const MAX_GUIDES = 10;

// Allowed values
const CATEGORIES = ['Paper and Cardboard', 'Plastic Items', 'Textiles', 'Electrical Items'];
const OUTCOMES = ['Reuse', 'Repair assessment', 'Recycling enquiry', 'Specialist advice'];
const ZONES = ['North', 'Central', 'South'];
const ICONS = {
  Reuse: '[Reuse]',
  'Repair assessment': '[Assess]',
  'Recycling enquiry': '[Recycle]',
  'Specialist advice': '[Advice]'
};

// App state
let theme = 'light';
let storageOK = true;
let draft = { itemId: null, answers: { risk: '', usable: '', repairInterest: '' }, calculated: false, selectedCentreId: null };
let savedGuides = [];
let onConfirmAction = null;
let lastFocus = null;

// Helper to create an HTML element with text
function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
}

function getItem(id) {
  for (let i = 0; i < itemsData.length; i++) {
    if (itemsData[i].id === id) return itemsData[i];
  }
  return null;
}

function getCentre(id) {
  for (let i = 0; i < centresData.length; i++) {
    if (centresData[i].id === id) return centresData[i];
  }
  return null;
}

function validAnswers(ans) {
  return (
    ans &&
    ['Yes', 'No', 'Unknown'].includes(ans.risk) &&
    ['Yes', 'No', 'Unknown'].includes(ans.usable) &&
    ['Yes', 'No'].includes(ans.repairInterest)
  );
}

// Validate seed JSON data (F01)
function checkSeedData() {
  if (!Array.isArray(itemsData) || itemsData.length !== 20) return 'items.json must have 20 items.';
  if (!Array.isArray(centresData) || centresData.length !== 12) return 'centres.json must have 12 centres.';
  for (let i = 0; i < itemsData.length; i++) {
    const it = itemsData[i];
    if (!it.id || !it.name || !CATEGORIES.includes(it.category) || typeof it.repairEligible !== 'boolean' || typeof it.recycleEligible !== 'boolean') {
      return 'Invalid item in items.json.';
    }
  }
  for (let i = 0; i < centresData.length; i++) {
    const ct = centresData[i];
    if (!ct.id || !ct.name || !OUTCOMES.includes(ct.serviceType) || !ZONES.includes(ct.zone) || !Array.isArray(ct.acceptedCategories)) {
      return 'Invalid centre in centres.json.';
    }
  }
  return null;
}

// Ordered decision rules: D1 -> D2 -> D3 -> D4 -> D5
function evaluateRules(item, ans) {
  let id = 'D5';
  if (ans.risk !== 'No' || ans.usable === 'Unknown') {
    id = 'D1';
  } else if (ans.usable === 'Yes') {
    id = 'D2';
  } else if (ans.repairInterest === 'Yes' && item.repairEligible) {
    id = 'D3';
  } else if (item.recycleEligible) {
    id = 'D4';
  }
  for (let i = 0; i < rulesData.rules.length; i++) {
    if (rulesData.rules[i].id === id) return rulesData.rules[i];
  }
  return rulesData.rules[rulesData.rules.length - 1];
}

// Match centres by serviceType AND acceptedCategories (+ optional zone)
function matchCentres(outcome, category, zone) {
  const list = [];
  for (let i = 0; i < centresData.length; i++) {
    const c = centresData[i];
    if (c.serviceType === outcome && c.acceptedCategories.includes(category) && (zone === 'All' || c.zone === zone)) {
      list.push(c);
    }
  }
  return list;
}

// Save and load localStorage
function savePrefs() {
  if (!storageOK) return;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: theme, draft: draft.itemId ? draft : null, schemaVersion: 1 }));
  } catch (e) {}
}

function saveGuides() {
  if (!storageOK) return;
  try {
    localStorage.setItem(GUIDES_KEY, JSON.stringify(savedGuides));
  } catch (e) {}
}

function loadState() {
  try {
    localStorage.setItem('itt588.probe', '1');
    localStorage.removeItem('itt588.probe');
  } catch (e) {
    storageOK = false;
    document.getElementById('storage-warning').classList.remove('d-none');
    return;
  }

  let badData = false;
  try {
    const rawP = localStorage.getItem(PREFS_KEY);
    if (rawP !== null) {
      const p = JSON.parse(rawP);
      if (!p || (p.theme !== 'light' && p.theme !== 'high-contrast') || p.schemaVersion !== 1) {
        badData = true;
      } else {
        theme = p.theme;
        if (p.draft && p.draft.itemId) {
          draft = {
            itemId: p.draft.itemId,
            answers: p.draft.answers || { risk: '', usable: '', repairInterest: '' },
            calculated: Boolean(p.draft.calculated),
            selectedCentreId: p.draft.selectedCentreId || null
          };
        }
      }
    }

    const rawG = localStorage.getItem(GUIDES_KEY);
    if (rawG !== null) {
      const gList = JSON.parse(rawG);
      if (!Array.isArray(gList) || gList.length > MAX_GUIDES) {
        badData = true;
      } else {
        for (let i = 0; i < gList.length; i++) {
          const g = gList[i];
          if (!g || !getItem(g.itemId) || !validAnswers(g.answers) || !g.ruleVersion || !g.savedAt) {
            badData = true;
            break;
          }
        }
        if (!badData) savedGuides = gList;
      }
    }
  } catch (e) {
    badData = true;
  }

  if (badData) {
    theme = 'light';
    savedGuides = [];
    draft = { itemId: null, answers: { risk: '', usable: '', repairInterest: '' }, calculated: false, selectedCentreId: null };
    document.getElementById('malformed-warning').classList.remove('d-none');
  }
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-bs-theme', theme === 'high-contrast' ? 'dark' : 'light');
  const btn = document.getElementById('btn-theme');
  if (btn) {
    btn.textContent = theme === 'light' ? 'Theme: Light' : 'Theme: High Contrast';
    btn.setAttribute('aria-pressed', String(theme === 'high-contrast'));
  }
}

function updateCounts() {
  const n = String(savedGuides.length);
  const nav = document.getElementById('nav-saved-count');
  const home = document.getElementById('home-saved-count');
  const heading = document.getElementById('saved-count-heading');
  if (nav) nav.textContent = n;
  if (home) home.textContent = n;
  if (heading) heading.textContent = 'Saved Guides (' + n + '/' + MAX_GUIDES + ')';
}

// Confirmation dialog
function openDialog(title, msg, okText, action) {
  lastFocus = document.activeElement;
  onConfirmAction = action;
  document.getElementById('confirm-dialog-title').textContent = title;
  document.getElementById('confirm-dialog-msg').textContent = msg;
  document.getElementById('btn-dialog-ok').textContent = okText;
  document.getElementById('confirm-dialog').classList.remove('d-none');
  document.getElementById('btn-dialog-cancel').focus();
}

function closeDialog() {
  document.getElementById('confirm-dialog').classList.add('d-none');
  onConfirmAction = null;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function resetDemo() {
  if (storageOK) {
    localStorage.removeItem(PREFS_KEY);
    localStorage.removeItem(GUIDES_KEY);
  }
  window.location.href = './index.html';
}

// Reusable footer
function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML =
    '<div class="container"><p class="small mb-0">&copy; 2026 <strong>Group 5 (Class CS2514A)</strong> &middot; ITT588 Front-End Technologies, UiTM</p></div>';
}

// Page 1: Home
function setupHome() {
  document.getElementById('btn-start-guide').onclick = function () {
    window.location.href = draft.itemId && getItem(draft.itemId) ? './questions.html?item=' + draft.itemId : './catalogue.html';
  };
}

// Page 2: Item Catalogue
function setupCatalogue() {
  function render() {
    const q = document.getElementById('catalogue-search').value.trim().toLowerCase();
    const cat = document.getElementById('catalogue-category').value;
    const sort = document.getElementById('catalogue-sort').value;

    const list = [];
    for (let i = 0; i < itemsData.length; i++) {
      const it = itemsData[i];
      const matchText = q === '' || it.name.toLowerCase().includes(q) || it.description.toLowerCase().includes(q);
      const matchCat = cat === 'All' || it.category === cat;
      if (matchText && matchCat) list.push(it);
    }
    list.sort(function (a, b) {
      return sort === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    });

    document.getElementById('catalogue-count').textContent = 'Showing ' + list.length + ' of ' + itemsData.length + ' fictional items.';
    const grid = document.getElementById('catalogue-grid');
    const empty = document.getElementById('catalogue-empty');
    grid.replaceChildren();
    empty.classList.toggle('d-none', list.length > 0);

    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const col = makeEl('div', 'col');
      const card = makeEl('article', 'card h-100 shadow-sm');
      const img = makeEl('img', 'card-img-top p-2');
      img.src = it.imagePath;
      img.alt = it.name;

      const body = makeEl('div', 'card-body d-flex flex-column');
      body.appendChild(makeEl('h2', 'h5 card-title', it.id + ' · ' + it.name));
      body.appendChild(makeEl('p', 'small mb-2', 'Category: ' + it.category));
      body.appendChild(makeEl('p', 'card-text flex-grow-1', it.description));
      body.appendChild(makeEl('p', 'small mb-3', 'Repair: ' + (it.repairEligible ? 'Yes' : 'No') + ' · Recycle: ' + (it.recycleEligible ? 'Yes' : 'No')));

      const btn = makeEl('button', 'btn btn-primary mt-auto', 'Answer Questions');
      btn.type = 'button';
      btn.onclick = function () {
        draft = { itemId: it.id, answers: { risk: '', usable: '', repairInterest: '' }, calculated: false, selectedCentreId: null };
        savePrefs();
        window.location.href = './questions.html?item=' + it.id;
      };

      body.appendChild(btn);
      card.appendChild(img);
      card.appendChild(body);
      col.appendChild(card);
      grid.appendChild(col);
    }
  }

  function clear() {
    document.getElementById('catalogue-search').value = '';
    document.getElementById('catalogue-category').value = 'All';
    document.getElementById('catalogue-sort').value = 'asc';
    render();
  }

  document.getElementById('catalogue-search').oninput = render;
  document.getElementById('catalogue-category').onchange = render;
  document.getElementById('catalogue-sort').onchange = render;
  document.getElementById('btn-clear-catalogue').onclick = clear;
  document.getElementById('btn-empty-catalogue').onclick = clear;
  render();
}

// Page 3: Condition Questions
function setupQuestions() {
  const urlId = new URLSearchParams(window.location.search).get('item');
  const activeId = urlId !== null ? urlId : draft.itemId;
  const item = getItem(activeId);

  if (!item) {
    document.getElementById('questions-unknown').classList.remove('d-none');
    document.getElementById('questions-content').classList.add('d-none');
    document.getElementById('questions-unknown-msg').textContent = activeId
      ? 'No item matched ID "' + activeId + '".'
      : 'Please select an item from the Item Catalogue first.';
    return;
  }

  if (draft.itemId !== item.id) {
    draft = { itemId: item.id, answers: { risk: '', usable: '', repairInterest: '' }, calculated: false, selectedCentreId: null };
    savePrefs();
  }

  document.getElementById('q-item-title').textContent = item.id + ' · ' + item.name + ' (' + item.category + ')';
  document.getElementById('q-item-desc').textContent = item.description;
  document.getElementById('q-item-flags').textContent =
    'Demo flags — Repair: ' + (item.repairEligible ? 'Eligible' : 'Not Eligible') + ', Recycle: ' + (item.recycleEligible ? 'Eligible' : 'Not Eligible') + '.';

  const fields = ['risk', 'usable', 'repairInterest'];
  for (let i = 0; i < fields.length; i++) {
    const radios = document.querySelectorAll('input[name="' + fields[i] + '"]');
    for (let r = 0; r < radios.length; r++) {
      radios[r].checked = radios[r].value === draft.answers[fields[i]];
      radios[r].onchange = function () {
        draft.answers[this.name] = this.value;
        document.getElementById('error-' + this.name).textContent = '';
        draft.calculated = false;
        draft.selectedCentreId = null;
        savePrefs();
      };
    }
  }

  document.getElementById('questions-form').onsubmit = function (e) {
    e.preventDefault();
    let err = false;
    if (!['Yes', 'No', 'Unknown'].includes(draft.answers.risk)) {
      document.getElementById('error-risk').textContent = 'Please select Yes, No, or Unknown.';
      err = true;
    }
    if (!['Yes', 'No', 'Unknown'].includes(draft.answers.usable)) {
      document.getElementById('error-usable').textContent = 'Please select Yes, No, or Unknown.';
      err = true;
    }
    if (!['Yes', 'No'].includes(draft.answers.repairInterest)) {
      document.getElementById('error-repairInterest').textContent = 'Please select Yes or No.';
      err = true;
    }
    if (err) return;

    draft.calculated = true;
    draft.selectedCentreId = null;
    savePrefs();
    window.location.href = storageOK
      ? './results.html'
      : './results.html?item=' + item.id + '&risk=' + draft.answers.risk + '&usable=' + draft.answers.usable + '&repairInterest=' + draft.answers.repairInterest;
  };
}

// Page 4: Results & My Guides
function setupResults() {
  const params = new URLSearchParams(window.location.search);
  if (!draft.calculated && params.get('item')) {
    const qAns = { risk: params.get('risk') || '', usable: params.get('usable') || '', repairInterest: params.get('repairInterest') || '' };
    if (getItem(params.get('item')) && validAnswers(qAns)) {
      draft = { itemId: params.get('item'), answers: qAns, calculated: true, selectedCentreId: null };
    }
  }

  function showStatus(msg) {
    const box = document.getElementById('results-status');
    box.textContent = msg;
    box.classList.toggle('d-none', !msg);
  }

  function renderCentres(item, rule) {
    const zone = document.getElementById('results-zone-filter').value;
    const matches = matchCentres(rule.outcome, item.category, zone);
    const grid = document.getElementById('results-centres-grid');
    const noBox = document.getElementById('results-no-centres');
    const clearBtn = document.getElementById('btn-clear-results-zone');
    grid.replaceChildren();

    if (matches.length === 0) {
      noBox.classList.remove('d-none');
      document.getElementById('results-no-centres-text').textContent =
        'No centres match ' + rule.outcome + ' for ' + item.category + (zone !== 'All' ? ' in ' + zone + ' zone.' : '.');
      clearBtn.classList.toggle('d-none', zone === 'All');
      return;
    }
    noBox.classList.add('d-none');

    for (let i = 0; i < matches.length; i++) {
      const c = matches[i];
      const selected = draft.selectedCentreId === c.id;
      const col = makeEl('div', 'col');
      const card = makeEl('article', 'card h-100');
      const body = makeEl('div', 'card-body d-flex flex-column');
      body.appendChild(makeEl('h4', 'h6 fw-bold', c.name));
      body.appendChild(makeEl('p', 'small mb-1', 'Service: ' + c.serviceType + ' · Zone: ' + c.zone));
      body.appendChild(makeEl('p', 'small mb-2', 'Accepted: ' + c.acceptedCategories.join(', ')));
      body.appendChild(makeEl('p', 'small flex-grow-1', c.description));

      const btn = makeEl('button', 'btn mt-auto ' + (selected ? 'btn-primary' : 'btn-outline-secondary'), selected ? 'Selected (Click to Clear)' : 'Select Centre');
      btn.type = 'button';
      btn.onclick = function () {
        draft.selectedCentreId = selected ? null : c.id;
        savePrefs();
        renderCentres(item, rule);
      };
      body.appendChild(btn);
      card.appendChild(body);
      col.appendChild(card);
      grid.appendChild(col);
    }
  }

  function renderSaved() {
    updateCounts();
    const grid = document.getElementById('saved-guides-grid');
    const printEntries = document.getElementById('print-entries');
    grid.replaceChildren();
    printEntries.replaceChildren();

    document.getElementById('print-date').textContent = new Date().toLocaleString();
    document.getElementById('print-count').textContent = String(savedGuides.length);
    document.getElementById('saved-empty').classList.toggle('d-none', savedGuides.length > 0);
    document.getElementById('print-empty-msg').classList.toggle('d-none', savedGuides.length > 0);

    for (let i = 0; i < savedGuides.length; i++) {
      const g = savedGuides[i];
      const item = getItem(g.itemId);
      const rule = item ? evaluateRules(item, g.answers) : null;
      const centre = g.selectedCentreId ? getCentre(g.selectedCentreId) : null;

      // Screen card
      const col = makeEl('div', 'col');
      const card = makeEl('article', 'card h-100');
      const body = makeEl('div', 'card-body d-flex flex-column');
      body.appendChild(makeEl('h3', 'h5 card-title', g.itemId + ' · ' + (item ? item.name : 'Unknown')));
      body.appendChild(makeEl('p', 'small mb-1', 'Category: ' + (item ? item.category : 'Unknown')));
      if (g.ruleVersion !== CURRENT_RULE_VERSION) {
        body.appendChild(makeEl('div', 'alert alert-warning py-2 small', 'Updated from rule ' + g.ruleVersion + ' to ' + CURRENT_RULE_VERSION + '.'));
      }
      body.appendChild(makeEl('p', 'small mb-2', 'Answers: Risk ' + g.answers.risk + ' · Usable ' + g.answers.usable + ' · Repair ' + g.answers.repairInterest));
      if (rule) {
        const p = makeEl('p', 'mb-2');
        p.appendChild(makeEl('span', 'outcome-badge', (ICONS[rule.outcome] || '') + ' ' + rule.id + ': ' + rule.outcome));
        body.appendChild(p);
        body.appendChild(makeEl('p', 'small', rule.explanation));
      }
      body.appendChild(makeEl('p', 'small mt-auto', 'Centre: ' + (centre ? centre.name + ' (' + centre.zone + ')' : 'No centre selected')));

      const delBtn = makeEl('button', 'btn btn-outline-danger', 'Remove Guide');
      delBtn.type = 'button';
      delBtn.onclick = function () {
        openDialog('Remove Guide?', 'Remove saved guide for ' + g.itemId + '?', 'Remove', function () {
          savedGuides = savedGuides.filter(function (x) { return x.itemId !== g.itemId; });
          saveGuides();
          showStatus('Removed guide ' + g.itemId + '.');
          renderSaved();
        });
      };
      body.appendChild(delBtn);
      card.appendChild(body);
      col.appendChild(card);
      grid.appendChild(col);

      // Print entry
      const pCard = makeEl('article', 'card mb-3');
      const pBody = makeEl('div', 'card-body');
      pBody.appendChild(makeEl('h2', 'h5', g.itemId + ' · ' + (item ? item.name : 'Unknown') + ' (' + (item ? item.category : 'N/A') + ')'));
      pBody.appendChild(makeEl('p', 'mb-1', 'Answers: Risk: ' + g.answers.risk + ' | Usable: ' + g.answers.usable + ' | Repair: ' + g.answers.repairInterest));
      if (rule) {
        pBody.appendChild(makeEl('p', 'mb-1', 'Result: ' + rule.id + ' — ' + rule.outcome));
        pBody.appendChild(makeEl('p', 'mb-1', 'Explanation: ' + rule.explanation));
      }
      pBody.appendChild(makeEl('p', 'mb-0', 'Centre: ' + (centre ? centre.name + ' (' + centre.serviceType + ', ' + centre.zone + ')' : 'No centre selected')));
      pCard.appendChild(pBody);
      printEntries.appendChild(pCard);
    }
  }

  const item = getItem(draft.itemId);
  const valid = item && draft.calculated && validAnswers(draft.answers);
  const rule = valid ? evaluateRules(item, draft.answers) : null;

  document.getElementById('results-empty-calc').classList.toggle('d-none', Boolean(valid));
  document.getElementById('results-calc-box').classList.toggle('d-none', !valid);

  if (valid) {
    document.getElementById('res-item-summary').textContent = item.id + ' · ' + item.name + ' (' + item.category + ')';
    document.getElementById('res-answers-summary').textContent = 'Risk: ' + draft.answers.risk + ' · Usable: ' + draft.answers.usable + ' · Repair: ' + draft.answers.repairInterest;
    document.getElementById('res-outcome-badge').textContent = (ICONS[rule.outcome] || '') + ' ' + rule.id + ': ' + rule.outcome;
    document.getElementById('res-explanation').textContent = rule.explanation;
    renderCentres(item, rule);
  }

  function saveCurrent(replace) {
    const c = draft.selectedCentreId ? getCentre(draft.selectedCentreId) : null;
    const cId = c && c.serviceType === rule.outcome && c.acceptedCategories.includes(item.category) ? c.id : null;
    const rec = { itemId: item.id, answers: { risk: draft.answers.risk, usable: draft.answers.usable, repairInterest: draft.answers.repairInterest }, selectedCentreId: cId, savedAt: new Date().toISOString(), ruleVersion: CURRENT_RULE_VERSION };

    if (replace) {
      for (let i = 0; i < savedGuides.length; i++) {
        if (savedGuides[i].itemId === item.id) savedGuides[i] = rec;
      }
      showStatus('Replaced saved guide for ' + item.id + '.');
    } else {
      savedGuides.push(rec);
      showStatus('Saved guide for ' + item.id + '.');
    }
    saveGuides();
    renderSaved();
  }

  document.getElementById('btn-edit-answers').onclick = function () { window.location.href = './questions.html?item=' + draft.itemId; };
  document.getElementById('results-zone-filter').onchange = function () { if (valid) renderCentres(item, rule); };
  document.getElementById('btn-clear-results-zone').onclick = function () {
    document.getElementById('results-zone-filter').value = 'All';
    if (valid) renderCentres(item, rule);
  };
  document.getElementById('btn-save-guide').onclick = function () {
    if (!valid) return showStatus('Calculate a result first.');
    const exists = savedGuides.some(function (g) { return g.itemId === item.id; });
    if (exists) {
      openDialog('Replace Guide?', 'Replace existing saved guide for ' + item.id + '?', 'Replace', function () { saveCurrent(true); });
    } else if (savedGuides.length >= MAX_GUIDES) {
      showStatus('Maximum of ' + MAX_GUIDES + ' guides reached. Remove one first.');
    } else {
      saveCurrent(false);
    }
  };
  document.getElementById('btn-print-report').onclick = function () { window.print(); };
  renderSaved();
}

// Page 5: Centre Directory
function setupDirectory() {
  function render() {
    const svc = document.getElementById('directory-service').value;
    const zone = document.getElementById('directory-zone').value;
    const list = [];
    for (let i = 0; i < centresData.length; i++) {
      const c = centresData[i];
      if ((svc === 'All' || c.serviceType === svc) && (zone === 'All' || c.zone === zone)) list.push(c);
    }
    document.getElementById('directory-count').textContent = 'Showing ' + list.length + ' of ' + centresData.length + ' fictional centres.';
    const grid = document.getElementById('directory-grid');
    grid.replaceChildren();
    document.getElementById('directory-empty').classList.toggle('d-none', list.length > 0);

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const col = makeEl('div', 'col');
      const card = makeEl('article', 'card h-100 shadow-sm');
      const body = makeEl('div', 'card-body');
      body.appendChild(makeEl('h2', 'h5 card-title', c.id + ' · ' + c.name));
      body.appendChild(makeEl('p', 'small mb-1', 'Service: ' + c.serviceType + ' · Zone: ' + c.zone));
      body.appendChild(makeEl('p', 'small mb-2', 'Accepted: ' + c.acceptedCategories.join(', ')));
      body.appendChild(makeEl('p', 'card-text mb-0', c.description));
      card.appendChild(body);
      col.appendChild(card);
      grid.appendChild(col);
    }
  }

  function clear() {
    document.getElementById('directory-service').value = 'All';
    document.getElementById('directory-zone').value = 'All';
    render();
  }

  document.getElementById('directory-service').onchange = render;
  document.getElementById('directory-zone').onchange = render;
  document.getElementById('btn-clear-directory').onclick = clear;
  document.getElementById('btn-empty-directory').onclick = clear;
  render();
}

// Page 6: About & Help
function setupAbout() {
  const tbody = document.getElementById('about-rules-body');
  tbody.replaceChildren();
  for (let i = 0; i < rulesData.rules.length; i++) {
    const r = rulesData.rules[i];
    const tr = makeEl('tr');
    tr.appendChild(makeEl('td', 'fw-bold', r.id));
    tr.appendChild(makeEl('td', '', r.conditionLabel));
    tr.appendChild(makeEl('td', '', r.outcome));
    tbody.appendChild(tr);
  }
}

// Start app
async function init() {
  renderFooter();
  try {
    const [r1, r2, r3] = await Promise.all([
      fetch('./data/items.json', { cache: 'no-cache' }),
      fetch('./data/centres.json', { cache: 'no-cache' }),
      fetch('./data/rules.json', { cache: 'no-cache' })
    ]);
    if (!r1.ok || !r2.ok || !r3.ok) throw new Error('Load failed');
    itemsData = await r1.json();
    centresData = await r2.json();
    rulesData = await r3.json();
    CURRENT_RULE_VERSION = rulesData.ruleVersion || '2026.1';
  } catch (e) {
    document.getElementById('seed-error-text').textContent = 'Failed to load JSON data. Run through Live Server or Plesk and click Retry.';
    document.getElementById('seed-error').classList.remove('d-none');
    document.getElementById('btn-retry-load').onclick = function () { window.location.reload(); };
    return;
  }

  const seedErr = checkSeedData();
  if (seedErr) {
    document.getElementById('seed-error-text').textContent = seedErr;
    document.getElementById('seed-error').classList.remove('d-none');
    document.getElementById('btn-retry-load').onclick = function () { window.location.reload(); };
    return;
  }

  loadState();
  applyTheme();
  updateCounts();

  document.getElementById('btn-theme').onclick = function () {
    theme = theme === 'light' ? 'high-contrast' : 'light';
    applyTheme();
    savePrefs();
  };
  document.getElementById('btn-reset-demo').onclick = function () {
    openDialog('Reset Demo?', 'Clear all saved guides, drafts, and theme?', 'Reset Demo', resetDemo);
  };
  document.getElementById('btn-recover-reset').onclick = resetDemo;
  document.getElementById('btn-dialog-cancel').onclick = closeDialog;
  document.getElementById('btn-dialog-ok').onclick = function () {
    const fn = onConfirmAction;
    closeDialog();
    if (fn) fn();
  };
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !document.getElementById('confirm-dialog').classList.contains('d-none')) closeDialog();
  });

  if (document.getElementById('page-home')) setupHome();
  if (document.getElementById('page-catalogue')) setupCatalogue();
  if (document.getElementById('page-questions')) setupQuestions();
  if (document.getElementById('page-results')) setupResults();
  if (document.getElementById('page-directory')) setupDirectory();
  if (document.getElementById('page-about')) setupAbout();
}

init();
