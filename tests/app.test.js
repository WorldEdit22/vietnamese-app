import { test } from 'node:test';
import assert from 'node:assert/strict';

// A small stand-in for the page, enough to run app.js: every element is a stub that
// keeps its innerHTML and listeners, so the test can draw screens and "click".
const elements = new Map();
function element(name) {
  return {
    name,
    id: name.startsWith('#') ? name.slice(1) : undefined,
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    open: false,
    scrollTop: 0,
    dataset: {},
    style: {},
    listeners: {},
    parentElement: null,
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener(type, fn) {
      (this.listeners[type] ||= []).push(fn);
    },
    fire(type, event = {}) {
      for (const fn of this.listeners[type] || []) fn({ target: this, preventDefault() {}, ...event });
    },
    setAttribute() {},
    focus() {},
    select() {},
    setSelectionRange() {},
    append() {},
    insertAdjacentHTML() {},
    querySelector: () => null,
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
      this.fire('close');
    },
  };
}
const $ = (sel) => {
  if (!elements.has(sel)) elements.set(sel, element(sel));
  return elements.get(sel);
};
const saved = new Map();
// The browser history: the app's own first entry, then whatever pushState adds. Like a real
// browser, go()/back() only queue a traversal; flush() performs the queued ones in order, each
// firing popstate (a traversal past the first entry means the user leaves the app).
// It starts with two entries left over from before a reload, which the app must walk back.
const popstateListeners = [];
const historyStub = {
  entries: [null, { win: 'sheet', n: 1 }, { win: 'book', n: 2 }],
  left: false,
  queue: [],
  get state() {
    return this.entries.at(-1);
  },
  pushState(state) {
    this.entries.push(state);
  },
  go(n) {
    this.queue.push(n);
  },
  back() {
    this.go(-1);
  },
  flush() {
    while (this.queue.length) {
      const n = -this.queue.shift();
      if (this.entries.length - 1 < n) {
        this.left = true;
        continue;
      }
      this.entries.length -= n;
      for (const fn of popstateListeners) fn({ state: this.entries.at(-1) });
    }
  },
};
Object.assign(globalThis, {
  window: globalThis,
  history: historyStub,
  addEventListener: (type, fn) => type === 'popstate' && popstateListeners.push(fn),
  document: Object.assign(element('document'), { querySelector: $, querySelectorAll: () => [], body: element('body') }),
  location: { protocol: 'http:' },
  scrollTo() {},
  confirm: () => true,
});
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)) },
});

// Seed before app.js loads: one real word mastered both ways, and a card for a word that no longer exists.
const { dayOf } = await import('../js/srs.js');
const { WORDS } = await import('../data/words.js');
const { T: METIN } = await import('../js/metin.js');
const mastered = () => ({ ivl: 30, due: dayOf(Date.now()) + 30, last: 'easy', prev: null });
saved.set(
  'vi.practice',
  JSON.stringify({
    migrated: true,
    cards: {
      'food:cơm': { say: mastered(), understand: mastered() },
      'food:gone': { say: mastered(), understand: mastered() },
    },
    daily: null,
  }),
);

await import('../js/app.js');
const leftoverBefore = historyStub.entries.length - 1;
historyStub.flush();
const leftoverAfter = historyStub.entries.length - 1;

// The app opens in Practice; the older tests below start from Browse.
const openedWith = $('#list').innerHTML;
$('#mode').fire('click', { target: { closest: (s) => (s === '[data-mode]' ? { dataset: { mode: 'browse' } } : null) } });

test('the app opens in Practice', () => {
  assert.ok(/class="pc"|class="pc-done"/.test(openedWith), 'the list shows a practice card or the done screen');
});

// A click on something inside a block, the way the list's click handler sees it.
const clickBlock = (key, onInfo) => {
  const block = { dataset: { key }, classList: { toggle() {} }, setAttribute() {} };
  $('#list').fire('click', { target: { closest: (s) => (s === '.block' ? block : s === '.b-info' && onInfo ? {} : null) } });
};
const clean = (html) => !/undefined|NaN|\[object Object\]/.test(html);

test('the word list draws with Swedish labels and no broken values', () => {
  const html = $('#list').innerHTML;
  assert.equal((html.match(/class="block/g) || []).length, WORDS.length, 'every word has a block');
  assert.ok(html.includes('data-key="drinks:nước"'));
  assert.ok(html.includes('<span>vatten</span>'), 'the block shows the Swedish');
  assert.ok(!html.includes('class="b-vi"'), 'the Vietnamese waits until it is switched on');
  assert.ok(clean(html));
});

const keysIn = (html) => [...html.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);

test('"most common" is p, then the order of the word list', () => {
  const byRank = [...WORDS].sort((a, b) => a.rank - b.rank).map((w) => w.id);
  const expected = WORDS.map((w, i) => ({ w, i })).sort((a, b) => a.w.p - b.w.p || a.i - b.i).map(({ w }) => w.id);
  assert.deepEqual(byRank, expected);
  assert.equal(byRank[0], 'phrases:dạ');
});

test('A–Z vietnamesiska sorts in Vietnamese order: ă after a, đ after d', async () => {
  const { compareVi } = await import('../js/viet.js');
  const sortBy = (value) => $('#sort').fire('change', { target: { value } });
  try {
    sortBy('vi');
    const keys = keysIn($('#list').innerHTML);
    assert.deepEqual(keys, [...WORDS].sort((a, b) => compareVi(a.vi, b.vi)).map((w) => w.id));
    const at = (id) => keys.indexOf(id);
    assert.ok(at('actions:ăn') < at('family:ba'), 'ăn comes before ba');
    assert.ok(at('family:dì') < at('actions:đi') && at('actions:đi') < at('drinks:nước'), 'đi comes after dì and before nước');
    sortBy('sv');
    const sv = keysIn($('#list').innerHTML).map((k) => WORDS.find((w) => w.id === k).label);
    assert.deepEqual(sv, [...sv].sort((a, b) => a.localeCompare(b, 'sv')), 'A–Ö svenska sorts the Swedish labels');
  } finally {
    sortBy('topic');
  }
});

test('the word list has no learned look and counts mastered words; cards for words that no longer exist count nowhere', () => {
  assert.ok(!$('#list').innerHTML.includes('class="block on'));
  assert.equal($('#progress').textContent, METIN.mastered(1, WORDS.length));
});

test('the status filter and the learned sorts are gone', () => {
  const html = $('#sort').innerHTML;
  assert.ok(html.includes('value="topic"'), 'the sort list is drawn');
  assert.ok(!/value="(todo|learned)"/.test(html));
});

test('a word window shows the Vietnamese, its classifier phrase and examples, and no pronunciation', () => {
  clickBlock('drinks:nước', true);
  const html = $('#sheet-body').innerHTML;
  assert.ok(html.includes('<h2>vatten</h2>'), 'Swedish title');
  assert.ok(html.includes('<span lang="vi">nước</span>'), 'Vietnamese headline');
  assert.ok(html.includes('data-say="nước"'), 'with a speaker');
  assert.ok(html.includes('<div class="forms" lang="vi">ly nước</div>'), 'the classifier phrase');
  assert.ok(!html.includes('class="hint"'), 'no pronunciation hint');
  assert.ok(html.includes('class="ex-vi" lang="vi"'), 'examples');
  assert.ok(html.includes('data-act="book"') && html.includes('data-act="translate"'));
  assert.ok(clean(html));
  $('#sheet').close();
});

test('a word window shows the Northern word where the North says something else', () => {
  clickBlock('meal:muỗng', true);
  try {
    const html = $('#sheet-body').innerHTML;
    assert.ok(html.includes('<div class="forms" lang="vi">cái muỗng</div>'));
    assert.ok(html.includes(METIN.north('thìa')));
  } finally {
    $('#sheet').close();
  }
  clickBlock('drinks:nước', true);
  assert.ok(!$('#sheet-body').innerHTML.includes(METIN.north('')), 'none where the North says the same');
  $('#sheet').close();
});

test('a pattern window shows its variants with examples', () => {
  clickBlock('p:want', true);
  const html = $('#sheet-body').innerHTML;
  assert.ok(html.includes('<h2>Jag vill ___</h2>'), 'Swedish title');
  assert.ok(html.includes('<span lang="vi">Con muốn ___</span>'), 'Vietnamese headline');
  assert.ok(html.includes('<div class="v-vi" lang="vi">Cho con xin ___</div>') && html.includes('<div class="v-sv">Kan jag få ___?</div>'), 'every variant');
  assert.ok(html.includes('class="ex-vi" lang="vi"'));
  assert.ok(!html.includes('class="hint"'));
  assert.ok(clean(html));
  $('#sheet').close();
});

test('the translator opens', () => {
  $('#tr-btn').fire('click');
  assert.ok($('#translator-body').innerHTML.includes(`placeholder="${METIN.translator.placeholder(METIN.translator.names.sv)}"`), 'opens with Swedish');
  assert.ok($('#translator-body').innerHTML.includes('lang="sv"'));
  $('#translator').close();
});

const { BOK } = await import('../data/bok.js');
// A click inside the book: on a [data-act] button, and optionally also inside a [data-say] speaker.
const clickBook = (dataset, say = null) =>
  $('#book').fire('click', { target: { closest: (s) => (s === '[data-act]' ? { dataset } : s === '[data-say]' ? say : null) } });
const bookRows = () => ($('#book-body').innerHTML.match(/data-act="open-section"/g) || []).length;
// Leave the book closed and back at its list, so the next test starts clean.
const resetBook = () => {
  if ($('#book').open) $('#book').close();
  $('#book-btn').fire('click');
  if (!bookRows()) clickBook({ act: 'back' });
  $('#book').close();
};

test('the book button opens the book on its section list', () => {
  try {
    $('#book-btn').fire('click');
    assert.ok($('#book').open);
    assert.equal(bookRows(), BOK.length);
    assert.ok($('#book-body').innerHTML.includes(`data-id="${BOK[0].id}"`) && BOK[0].id === 'letters', 'the alphabet is first');
    assert.ok($('#book-body').innerHTML.includes(`<h2>${METIN.book.title}</h2>`));
    assert.ok(clean($('#book-body').innerHTML));
  } finally {
    resetBook();
  }
});

test('opening the alphabet section shows the letters and the tones', () => {
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: 'letters' });
    const html = $('#book-body').innerHTML;
    assert.equal((html.match(/class="abc-row"/g) || []).length, 29);
    assert.equal((html.match(/class="abc-tone"/g) || []).length, 6);
    assert.ok(!html.includes('class="hint"'), 'no pronunciation hints');
    assert.ok(html.includes('data-act="back"'));
    assert.ok(clean(html));
  } finally {
    resetBook();
  }
});

const sectionHtml = (id) => {
  $('#book-btn').fire('click');
  clickBook({ act: 'open-section', id });
  const html = $('#book-body').innerHTML;
  resetBook();
  return html;
};

test('a grammar section draws its blocks, with no pronunciation lines', () => {
  const html = sectionHtml('wordorder');
  assert.ok(html.includes('class="gd-p"') && html.includes('class="ex"') && html.includes('class="gd-tip"'));
  assert.ok(clean(html));
  assert.ok(!html.includes('class="hint"'));
});

test('back returns to the list; the book reopens where you left it', () => {
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: 'wordorder' });
    $('#book').close();
    $('#book-btn').fire('click');
    assert.ok($('#book-body').innerHTML.includes('data-act="back"'), 'reopens on the same section');
    assert.ok(!bookRows());
    clickBook({ act: 'back' });
    assert.equal(bookRows(), BOK.length, 'back shows the list');
    clickBook({ act: 'close' });
    assert.ok(!$('#book').open, 'close closes');
  } finally {
    resetBook();
  }
});

test('the list and the section keep their own scroll positions', () => {
  try {
    $('#book-btn').fire('click');
    $('#book').scrollTop = 70;
    clickBook({ act: 'open-section', id: 'wordorder' });
    assert.equal($('#book').scrollTop, 0, 'a section starts at the top');
    $('#book').scrollTop = 40;
    clickBook({ act: 'back' });
    assert.equal($('#book').scrollTop, 70, 'the list is where it was');
    clickBook({ act: 'open-section', id: 'wordorder' });
    assert.equal($('#book').scrollTop, 0);
    $('#book').scrollTop = 33;
    clickBook({ act: 'close' });
    $('#book').scrollTop = 0; // a closed dialog reads 0
    $('#book-btn').fire('click');
    assert.equal($('#book').scrollTop, 33, 'closing saved the scroll of the section');
  } finally {
    resetBook();
  }
});

test('the book opened from a word window closes back to it', () => {
  clickBlock('drinks:nước', true);
  try {
    const html = $('#sheet-body').innerHTML;
    const btn = { dataset: { act: 'book' } };
    $('#sheet-body').fire('click', { target: { closest: (s) => (s === '[data-act]' ? btn : null) } });
    assert.ok($('#book').open, 'opens on top of the word window');
    $('#book').close();
    assert.ok($('#sheet').open, 'the word window is still there');
    assert.equal($('#sheet-body').innerHTML, html, 'with the same word');
  } finally {
    resetBook();
    $('#sheet').close();
  }
});

test('a speaker in a section speaks and stays', () => {
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: 'wordorder' });
    const before = $('#book-body').innerHTML;
    clickBook({ act: 'back' }, { dataset: { say: 'kaffe' } });
    assert.equal($('#book-body').innerHTML, before, 'a [data-say] hit wins over a [data-act]');
    assert.ok($('#book').open);
  } finally {
    resetBook();
  }
});

test('Settings draws in Swedish, without a pronunciation switch', () => {
  $('#gear').fire('click');
  const html = $('#settings').innerHTML;
  const S = METIN.settings;
  for (const text of [S.blocks, S.voiceTitle, S.progress, S.about, 'id="set-showvi"']) assert.ok(html.includes(text), text);
  assert.ok(!html.includes('set-hints') && !html.includes('set-showsv'));
  assert.ok(clean(html));
  $('#gear').fire('click');
});

// The switch is in Settings; the gear goes there and back to the list.
const showVi = (checked) => {
  $('#gear').fire('click');
  $('#settings').fire('change', { target: { id: 'set-showvi', checked } });
  $('#gear').fire('click');
};

test('the Settings switch shows the Vietnamese on the blocks', () => {
  try {
    showVi(true);
    assert.ok($('#list').innerHTML.includes('<div class="b-vi" lang="vi">nước</div>'));
  } finally {
    showVi(false);
  }
  assert.ok(!$('#list').innerHTML.includes('class="b-vi"'));
});

const { HJALP } = await import('../data/hjalp.js');
const clickHelp = (dataset) => $('#help').fire('click', { target: { closest: (s) => (s === '[data-act]' ? { dataset } : null) } });
const helpRows = () => ($('#help-body').innerHTML.match(/data-act="open-section"/g) || []).length;

test('the ? button opens the help: intro, then the topics in order', () => {
  try {
    $('#help-btn').fire('click');
    assert.ok($('#help').open);
    const html = $('#help-body').innerHTML;
    assert.ok(clean(html));
    assert.ok(html.includes(`<h2>${METIN.help.title}</h2>`), 'the title');
    assert.ok(html.includes('class="gd-intro"') && html.includes(HJALP.intro), 'the intro shows');
    assert.equal(helpRows(), HJALP.sections.length);
    const ids = [...html.matchAll(/data-act="open-section" data-id="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ['practice', 'browse', 'windows', 'search', 'translate', 'book', 'ai', 'settings', 'phone', 'routine']);
    clickHelp({ act: 'open-section', id: 'phone' });
    assert.ok($('#help-body').innerHTML.includes('data-act="back"') && !helpRows(), 'a topic page');
    assert.ok($('#help-body').innerHTML.includes('<h2>Din telefon</h2>') && $('#help-body').innerHTML.includes('<b>Lägg till på startskärmen</b>'));
    assert.ok(clean($('#help-body').innerHTML));
    clickHelp({ act: 'back' });
    assert.equal(helpRows(), HJALP.sections.length, 'back shows the list');
  } finally {
    if ($('#help').open) $('#help').close();
    $('#help-btn').fire('click');
    if (!helpRows()) clickHelp({ act: 'back' });
    $('#help').close();
  }
});

test('the book list shows the chapter headings in order', async () => {
  const { esc } = await import('../js/html.js');
  try {
    $('#book-btn').fire('click');
    const headings = [...$('#book-body').innerHTML.matchAll(/<h3 class="gd-chapter">([^<]*)<\/h3>/g)].map((m) => m[1]);
    assert.deepEqual(headings, [...new Set(BOK.map((s) => s.chapter))].map(esc));
  } finally {
    resetBook();
  }
});

test('Next opens the next section at its top; the last section and help topics have none', async () => {
  const { esc } = await import('../js/html.js');
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: BOK[0].id });
    assert.ok($('#book-body').innerHTML.includes(`data-act="next" data-id="${BOK[1].id}"`));
    $('#book').scrollTop = 50;
    clickBook({ act: 'next', id: BOK[1].id });
    assert.ok($('#book-body').innerHTML.includes(`<h2>${esc(BOK[1].title)}</h2>`));
    assert.equal($('#book').scrollTop, 0, 'the next page starts at its top');
    $('#book').close();
    $('#book-btn').fire('click');
    assert.ok($('#book-body').innerHTML.includes(`<h2>${esc(BOK[1].title)}</h2>`), 'reopens on the next section');
    clickBook({ act: 'back' });
    clickBook({ act: 'open-section', id: BOK.at(-1).id });
    assert.ok(!$('#book-body').innerHTML.includes('gd-next'), 'the last section has no Next');
    $('#help-btn').fire('click');
    clickHelp({ act: 'open-section', id: 'book' });
    assert.ok($('#help-body').innerHTML.includes('data-act="back"') && !$('#help-body').innerHTML.includes('gd-next'), 'a help topic has no Next');
  } finally {
    if ($('#help').open) $('#help').close();
    $('#help-btn').fire('click');
    if (!helpRows()) clickHelp({ act: 'back' });
    $('#help').close();
    resetBook();
  }
});

const { store } = await import('../js/store.js');
const clickSheet = (dataset) => $('#sheet-body').fire('click', { target: { closest: (s) => (s === '[data-act]' ? { dataset } : null) } });
const onButton = (html, dir, grade) => html.includes(`class="on" data-act="recall" data-dir="${dir}" data-grade="${grade}"`);
const clickSettings = (id) => $('#settings').fire('click', { target: { id, closest: () => null } });
const withSettings = async (fn) => {
  $('#gear').fire('click');
  try {
    await fn();
  } finally {
    $('#gear').fire('click');
  }
};

test("a word window shows both directions' recall state with New highlighted", () => {
  clickBlock('drinks:nước', true);
  try {
    const html = $('#sheet-body').innerHTML;
    assert.equal((html.match(/data-dir="/g) || []).length, 8, 'two rows of four buttons');
    assert.ok(html.includes('SV → VI') && html.includes('VI → SV') && html.includes(METIN.practice.title));
    assert.ok(onButton(html, 'say', 'new') && onButton(html, 'understand', 'new'));
    assert.ok(!html.includes('learn-btn') && clean(html));
  } finally {
    $('#sheet').close();
  }
});

test('tapping Easy in the window answers that direction now; tapping New puts it back, and Easy again restores it', () => {
  const today = dayOf(Date.now());
  const dose = store.doseLeft('say', today);
  clickBlock('drinks:nước', true);
  try {
    $('#sheet').scrollTop = 120;
    clickSheet({ act: 'recall', dir: 'say', grade: 'easy' });
    assert.equal(store.card('drinks:nước', 'say').last, 'easy');
    assert.ok(onButton($('#sheet-body').innerHTML, 'say', 'easy'), 'the window is redrawn');
    assert.ok(onButton($('#sheet-body').innerHTML, 'understand', 'new'), 'the other direction is untouched');
    assert.equal($('#sheet').scrollTop, 120, 'the scroll position is kept');
    assert.equal(store.doseLeft('say', today), dose, 'the daily dose is untouched');

    clickSheet({ act: 'recall', dir: 'say', grade: 'new' });
    assert.ok(onButton($('#sheet-body').innerHTML, 'say', 'new'));
    assert.equal(store.card('drinks:nước', 'say')?.last ?? 'new', 'new');

    clickSheet({ act: 'recall', dir: 'say', grade: 'easy' });
    assert.equal(store.card('drinks:nước', 'say').last, 'easy');
    assert.equal(store.doseLeft('say', today), dose);
  } finally {
    $('#sheet').close();
    const cards = { ...store.cards };
    delete cards['drinks:nước'];
    store.replaceCards(cards);
  }
});

test('Settings shows mastered counts, in Swedish', () =>
  withSettings(() => {
    const html = $('#settings').innerHTML;
    assert.ok(html.includes(`1 av ${WORDS.length} ord är inlärda.`), html);
  }));

test('Restore asks first: declined leaves the cards as they were', () =>
  withSettings(() => {
    const before = structuredClone(store.cards);
    const backup = JSON.parse(store.backupText());
    backup.cards = {};
    const ask = globalThis.confirm;
    let asked = 0;
    globalThis.confirm = () => (asked++, false);
    try {
      clickSettings('set-restore'); // opens the paste box
      $('#set-backup-text').value = JSON.stringify(backup);
      clickSettings('set-restore');
      assert.equal(asked, 1);
      assert.deepEqual(store.cards, before);
    } finally {
      globalThis.confirm = ask;
    }
  }));

test('Reset clears practice data', () =>
  withSettings(() => {
    const before = structuredClone(store.cards);
    try {
      clickSettings('set-reset');
      assert.deepEqual(store.cards, {});
      assert.ok($('#settings').innerHTML.includes(`0 av ${WORDS.length} ord är inlärda.`));
    } finally {
      store.replaceCards(before);
    }
  }));

const tabTo = (tab) => document.querySelector('.tabs').fire('click', { target: { closest: () => ({ dataset: { tab } }) } });

test('switching tabs scrolls the list, not the window, back to the top', () => {
  $('#list').scrollTop = 500;
  try {
    tabTo('patterns');
    assert.equal($('#list').scrollTop, 0);
  } finally {
    tabTo('words');
  }
});

const search = (text) => {
  $('#search').value = text;
  $('#search').fire('input');
  return keysIn($('#list').innerHTML);
};

test('searching finds a word by its Swedish without å, ä, ö, and by its Vietnamese', () => {
  try {
    assert.ok(search('ata').includes('actions:ăn'), 'ata finds äta (ăn)');
    const pho = search('phở');
    assert.ok(pho.includes('food:phở'), 'phở finds phở');
    assert.ok(pho.includes('home:phòng'), 'the marks fold away, so phở also finds phòng');
    assert.ok(!pho.includes('drinks:nước'), 'and only words that match');
    const coffee = WORDS.find((w) => w.vi === 'cà phê');
    assert.ok(search('ca phe').includes(coffee.id), 'ca phe finds cà phê');
    assert.ok(search('Cà Phê').includes(coffee.id));
  } finally {
    search('');
  }
});

test("searching Patterns also looks in the variants' Vietnamese and Swedish", () => {
  tabTo('patterns');
  try {
    assert.deepEqual(search('cho con xin'), ['p:want']);
    assert.deepEqual(search('långsammare'), ['p:understand']);
  } finally {
    search('');
    tabTo('words');
  }
});

// ---------- practice ----------

const { esc } = await import('../js/html.js');
const { isNew } = await import('../js/srs.js');
const { intervalText } = await import('../js/practiceview.js');
const { PATTERNS } = await import('../data/patterns.js');
const ui = store.ui;
const today = () => dayOf(Date.now());
// A tap in the list: `hits` maps each selector the tapped spot is inside to that element's dataset.
const tapList = (hits) => $('#list').fire('click', { target: { closest: (s) => (hits[s] ? { dataset: hits[s] } : null) } });
const reveal = () => tapList({ '[data-act]': { act: 'reveal' } });
const answerWith = (grade) => tapList({ '[data-grade]': { grade } });
const act = (name) => tapList({ '[data-act]': { act: name } });
const setMode = (mode) => $('#mode').fire('click', { target: { closest: (s) => (s === '[data-mode]' ? { dataset: { mode } } : null) } });
// The Swedish on the front of the card on screen (the say side).
const front = () => $('#list').innerHTML.match(/<div class="pc-native">([^<]*)<\/div>/)?.[1];
const label = (x) => esc(x.label);
// The Vietnamese as a card shows it.
const target = (text) => `<span class="pc-target" lang="vi">${esc(text)}</span>`;
// Words most common first (app.js ranks them) that may come up as new in a direction:
// new there, and not answered in the other direction within the last week.
const BY_RANK = [...WORDS].sort((a, b) => a.rank - b.rank);
const otherDir = (dir) => (dir === 'say' ? 'understand' : 'say');
const heldBack = (id, dir) => {
  const seen = store.card(id, otherDir(dir))?.seen;
  return seen != null && today() - seen < 7;
};
const newWords = (dir) => BY_RANK.filter((w) => isNew(store.card(w.id, dir)) && !heldBack(w.id, dir));

// Runs fn in Practice (after setup); then back to Browse with the cards, the dose and the direction as they were.
// Math.random near 1 leaves every shuffle in order, so new cards come most common first and the tests can name them.
function inPractice(fn, setup = () => {}) {
  const cards = structuredClone(store.cards);
  const daily = structuredClone(store.practice.daily);
  const { dir } = ui;
  const random = Math.random;
  Math.random = () => 0.999;
  try {
    setup();
    setMode('practice');
    fn();
  } finally {
    Math.random = random;
    setMode('browse');
    store.replaceCards(cards);
    store.practice.daily = daily;
    store.savePractice();
    Object.assign(ui, { dir });
    store.saveUi();
  }
}

test('the mode buttons take their labels from T.practice.modes', async () => {
  const { T } = await import('../js/metin.js');
  const btn = (mode) => ({ dataset: { mode }, textContent: '', classList: { toggle() {} }, setAttribute() {} });
  const buttons = [btn('browse'), btn('practice')];
  const original = document.querySelectorAll;
  document.querySelectorAll = (s) => (s === '#mode button' ? buttons : []);
  try {
    setMode('practice');
    setMode('browse');
  } finally {
    document.querySelectorAll = original;
  }
  assert.equal(buttons[0].textContent, T.practice.modes.browse);
  assert.equal(buttons[1].textContent, T.practice.modes.practice);
});

test("Practice shows the most common word's native text and hides the search row", () => {
  store.toggleSelected('drinks:nước'); // so Browse has a Rensa (1) button to hide
  try {
    inPractice(() => {
      const html = $('#list').innerHTML;
      assert.equal(front(), label(newWords('say')[0]));
      assert.ok(html.includes('data-act="reveal"') && !html.includes('data-grade'), 'the answer waits for a tap');
      assert.ok(clean(html));
      assert.equal($('.search-row').hidden, true);
      assert.equal($('#sort').hidden, true);
      assert.equal($('#clear-sel').hidden, true);
      assert.equal($('#dir').hidden, false);
      assert.equal($('#dir').textContent, 'SV → VI');
      assert.equal($('#types').hidden, true, 'no chips');
      assert.equal($('.tabs').hidden, true, 'no Words / Patterns bar');
    });
    assert.equal($('#types').hidden, false, 'Browse shows its chips again');
    assert.equal($('.tabs').hidden, false, 'and the bar');
    assert.equal($('.search-row').hidden, false, 'Browse shows the search row again');
    assert.equal($('#sort').hidden, false);
    assert.equal($('#clear-sel').hidden, false);
    assert.equal($('#dir').hidden, true);
    assert.ok($('#list').innerHTML.includes('class="block'), 'and the blocks');
  } finally {
    store.toggleSelected('drinks:nước');
  }
});

test('revealing shows three answers; answering Easy saves the card and shows the next one, unrevealed', () =>
  inPractice(() => {
    const t = today();
    const [a, b] = newWords('say');
    const dose = store.doseLeft('say', t);
    reveal();
    let html = $('#list').innerHTML;
    assert.equal((html.match(/data-grade="/g) || []).length, 3);
    assert.ok(html.includes(target(a.vi)), 'the Vietnamese is on the back');
    assert.ok(!html.includes('pc-hint'), 'without a pronunciation hint');
    assert.equal(html.split(`<span class="grade-ivl">${esc(intervalText(0))}</span>`).length - 1, 3, "a new card's buttons all say today");
    assert.ok(clean(html));

    answerWith('easy');
    const card = store.card(a.id, 'say');
    assert.equal(card.last, 'easy');
    assert.deepEqual([card.due, card.step], [t, 1], 'still today, on the second step');
    assert.equal(store.doseLeft('say', t), dose - 1, "a new card uses one of the day's new cards");
    html = $('#list').innerHTML;
    assert.equal(front(), label(b));
    assert.ok(!html.includes('data-grade'), 'no answers on the next card until it is revealed');
    assert.ok(html.includes('data-act="undo"'));

    answerWith('easy'); // a quick second tap where the buttons were
    assert.equal(store.card(b.id, 'say'), undefined, 'the next card is not answered unseen');
    assert.equal(front(), label(b));
  }));

test('Forgot brings the card back 4 cards later', () =>
  inPractice(() => {
    const [a, b, c, d, e] = newWords('say');
    reveal();
    answerWith('forgot');
    assert.equal(store.card(a.id, 'say').last, 'forgot');
    assert.equal(store.card(a.id, 'say').due, today(), 'due today');
    const shown = [];
    for (let i = 0; i < 5; i++) {
      shown.push(front());
      reveal();
      answerWith('easy');
    }
    assert.deepEqual(shown, [b, c, d, e, a].map(label));
  }));

test('Easy on a new card brings it back 10 cards later; Easy again sends it away for a day', () =>
  inPractice(() => {
    const t = today();
    const words = newWords('say');
    reveal();
    answerWith('easy');
    const shown = [];
    for (let i = 0; i < 11; i++) {
      shown.push(front());
      reveal();
      answerWith('easy');
    }
    assert.deepEqual(shown, [...words.slice(1, 11), words[0]].map(label));
    const card = store.card(words[0].id, 'say');
    assert.deepEqual([card.ivl, card.due, 'step' in card], [1, t + 1, false]);
  }));

test('a forgotten review card comes back 10 cards later, then leaves for a day with a lower ease', () => {
  const w = newWords('say').at(-1);
  inPractice(
    () => {
      const t = today();
      assert.equal(front(), label(w), 'the due card comes first');
      reveal();
      answerWith('forgot');
      assert.deepEqual([store.card(w.id, 'say').step, store.card(w.id, 'say').ease], [1, 2.3]);
      const shown = [];
      for (let i = 0; i < 11; i++) {
        shown.push(front());
        reveal();
        answerWith('easy');
      }
      assert.equal(shown.indexOf(label(w)), 10);
      assert.deepEqual([store.card(w.id, 'say').ivl, store.card(w.id, 'say').due], [1, t + 1]);
    },
    () => store.setCard(w.id, 'say', { ivl: 8, due: today() - 1, last: 'easy', prev: null }),
  );
});

test('a card still being learned comes back after leaving Practice and returning', () =>
  inPractice(() => {
    const [a, b] = newWords('say');
    reveal();
    answerWith('easy');
    assert.equal(front(), label(b));
    $('#gear').fire('click'); // to Settings and back: a fresh stack
    $('#gear').fire('click');
    assert.equal(front(), label(a), 'due today, so first in the new stack');
    assert.ok($('#progress').textContent.startsWith(METIN.practice.counts(1, 0).split(' · ')[0]), $('#progress').textContent);
  }));

test('Undo after Forgot restores the card and leaves it in the queue once', () =>
  inPractice(() => {
    const t = today();
    const [a, b, c, d, e, f] = newWords('say');
    const dose = store.doseLeft('say', t);
    reveal();
    answerWith('forgot');
    act('undo');
    assert.equal(store.card(a.id, 'say'), undefined, 'as it was: never answered');
    assert.equal(store.doseLeft('say', t), dose, 'its new-card count is given back');
    assert.equal(front(), label(a), 'at the front again');
    assert.ok(!$('#list').innerHTML.includes('data-act="undo"'), 'only the last answer can be undone');
    const shown = [];
    for (let i = 0; i < 6; i++) {
      shown.push(front());
      reveal();
      answerWith('easy');
    }
    assert.deepEqual(shown, [a, b, c, d, e, f].map(label));
  }));

test('Undo after the last card of a session brings that card back', () => {
  const t = today();
  inPractice(
    () => {
      const [a] = newWords('say');
      assert.equal(store.doseLeft('say', t), 1, 'one new card in this session');
      reveal();
      answerWith('easy');
      assert.equal(front(), label(a), 'the only card comes straight back for its second step');
      reveal();
      answerWith('easy');
      const html = $('#list').innerHTML;
      assert.ok(html.includes(METIN.practice.done) && html.includes('data-act="undo"'), 'Undo on the done screen');
      act('undo');
      const card = store.card(a.id, 'say');
      assert.deepEqual([card.ivl, card.step], [0, 1], 'as it was: on its second step');
      assert.equal(store.doseLeft('say', t), 0, 'a second answer gives back no new card');
      assert.equal(front(), label(a), 'the card is back');
      assert.ok(!$('#list').innerHTML.includes('data-act="undo"'));
    },
    () => {
      for (let i = 0; i < 14; i++) store.useDose('say', t);
    },
  );
});

test('after 15 new cards: Done for today with More; More gives 15 more', () =>
  inPractice(() => {
    const t = today();
    const answerAll = () => {
      let n = 0;
      for (; n < 50 && $('#list').innerHTML.includes('data-act="reveal"'); n++) {
        reveal();
        answerWith('easy');
      }
      return n;
    };
    assert.equal(store.doseLeft('say', t), 15);
    assert.equal(answerAll(), 30, 'each new card comes twice');
    let html = $('#list').innerHTML;
    assert.ok(html.includes(METIN.practice.done));
    assert.ok(html.includes(METIN.practice.newToday(15)));
    assert.match(html, /data-act="more"/);
    assert.equal($('#progress').textContent, METIN.practice.counts(0, 0));

    act('more');
    assert.equal(store.doseLeft('say', t), 15);
    assert.equal(answerAll(), 30, 'More gives 15 more, each coming twice');
    html = $('#list').innerHTML;
    assert.ok(html.includes(METIN.practice.newToday(30)));
    assert.ok(clean(html));
  }));

// Runs fn with a stand-in speech engine that has `voices`; every utterance spoken is pushed to `spoken`.
function withVoices(voices, spoken, fn) {
  globalThis.speechSynthesis = { cancel() {}, getVoices: () => voices, speak: (u) => spoken.push(u) };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  try {
    fn();
  } finally {
    delete globalThis.speechSynthesis;
    delete globalThis.SpeechSynthesisUtterance;
  }
}

test('without a Vietnamese voice a speaker does not speak and says so', () =>
  inPractice(() => {
    const spoken = [];
    withVoices([{ lang: 'sv-SE', name: 'Alva' }, { lang: 'en-US', name: 'Sam' }], spoken, () =>
      tapList({ '[data-say]': { say: 'Xin chào' } }),
    );
    assert.deepEqual(spoken, [], 'no other voice is used');
    assert.equal($('#toast').textContent, METIN.noVoice);
    assert.ok(METIN.noVoice.includes('vietnames'));
  }));

// A speech engine whose voice list is empty until `load(voices)` fires voiceschanged, like Chrome's first call.
function lazyVoices(spoken) {
  let voices = [];
  const listeners = new Set();
  globalThis.speechSynthesis = {
    cancel() {},
    getVoices: () => voices,
    speak: (u) => spoken.push(u),
    addEventListener: (type, fn) => type === 'voiceschanged' && listeners.add(fn),
    removeEventListener: (type, fn) => listeners.delete(fn),
  };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  return (v) => {
    voices = v;
    for (const fn of [...listeners]) fn();
  };
}
const dropSpeech = () => {
  delete globalThis.speechSynthesis;
  delete globalThis.SpeechSynthesisUtterance;
};

test('a first tap while the voice list is still empty waits for voiceschanged and then speaks', async () => {
  const spoken = [];
  const load = lazyVoices(spoken);
  try {
    $('#toast').textContent = '';
    inPractice(() => tapList({ '[data-say]': { say: 'Xin chào' } }));
    assert.deepEqual(spoken, [], 'nothing yet');
    load([{ lang: 'vi_VN', name: 'Linh' }]);
    assert.equal(spoken.length, 1);
    assert.equal(spoken[0].lang, 'vi-VN');
    assert.equal(spoken[0].voice.name, 'Linh');
    assert.notEqual($('#toast').textContent, METIN.noVoice);
  } finally {
    dropSpeech();
  }
});

test('if no Vietnamese voice ever arrives, the tap ends in the no-voice message without speaking', async () => {
  const spoken = [];
  lazyVoices(spoken);
  try {
    $('#toast').textContent = '';
    inPractice(() => tapList({ '[data-say]': { say: 'Xin chào' } }));
    await new Promise((r) => setTimeout(r, 1200));
    assert.deepEqual(spoken, []);
    assert.equal($('#toast').textContent, METIN.noVoice);
  } finally {
    dropSpeech();
  }
});

test('the direction switch flips the front to the target language', () =>
  inPractice(() => {
    const w = newWords('understand')[0];
    $('#dir').fire('click');
    assert.equal(ui.dir, 'understand');
    assert.equal($('#dir').textContent, 'VI → SV');
    const html = $('#list').innerHTML;
    assert.ok(html.includes(target(w.vi)), 'the Vietnamese is on the front');
    assert.ok(!html.includes('pc-hint'), 'without a pronunciation hint');
    assert.ok(!html.includes('pc-native'), 'the Swedish waits for the answer');

    // The speaker sits inside the tap-to-reveal area: tapping it speaks and reveals nothing.
    const spoken = [];
    withVoices([{ lang: 'sv-SE', name: 'Alva' }, { lang: 'vi_VN', name: 'Linh' }], spoken, () =>
      tapList({ '[data-say]': { say: w.vi }, '[data-act]': { act: 'reveal' } }),
    );
    assert.deepEqual(spoken.map((u) => u.text), [w.vi]);
    assert.equal(spoken[0].lang, 'vi-VN');
    assert.equal(spoken[0].voice.name, 'Linh', 'the Vietnamese voice, not the Swedish one');
    assert.ok(!$('#list').innerHTML.includes('data-grade'), 'still unrevealed');

    reveal();
    assert.ok($('#list').innerHTML.includes(`<div class="pc-native">${label(w)}</div>`));
    $('#dir').fire('click');
    assert.equal($('#dir').textContent, 'SV → VI');
    assert.equal(front(), label(newWords('say')[0]));
  }));

test("words done as new in one direction don't come up as new in the other the same week", () =>
  inPractice(() => {
    const [a, b, c, d] = newWords('say');
    for (let i = 0; i < 3; i++) {
      reveal();
      answerWith('easy');
    }
    $('#dir').fire('click');
    const html = $('#list').innerHTML;
    assert.ok(html.includes(target(d.vi)), 'the 4th most common word comes first');
    for (const w of [a, b, c]) assert.ok(!html.includes(target(w.vi)), w.vi);
  }));

test('"M new" and More count only the new cards that may be offered', () =>
  inPractice(
    () => {
      assert.equal($('#progress').textContent, METIN.practice.counts(0, 0));
      assert.ok(!$('#list').innerHTML.includes('data-act="more"'), 'no More: everything was just answered the other way');
    },
    () => {
      const t = today();
      const answered = { ivl: 3, due: t + 3, last: 'easy', prev: null, seen: t };
      const keys = [...WORDS.map((w) => w.id), ...PATTERNS.map((p) => p.key)];
      store.replaceCards(Object.fromEntries(keys.map((k) => [k, { understand: answered }])));
      ui.dir = 'say';
    },
  ));

test('a pattern card in the mix shows an example on the front, and a variant and the example on the back', () => {
  const p = PATTERNS[0];
  inPractice(
    () => {
      assert.equal(front(), esc(p.sv), 'the due pattern comes first');
      // The front also shows one of its own example sentences, in Swedish.
      const pairs = p.variants.flatMap((v) => v.ex);
      const shown = pairs.find(([, sv]) => $('#list').innerHTML.includes(`<div class="pc-front-ex"><div class="pc-native">${esc(sv)}</div>`));
      assert.ok(shown, 'an example sentence on the front');
      reveal();
      const html = $('#list').innerHTML;
      assert.ok(html.includes('class="pc-variant"') && html.includes('class="pc-ex"'));
      assert.ok(p.variants.some((v) => html.includes(target(v.vi))), "one of the pattern's own variants");
      assert.ok(html.includes(target(shown[0])), 'the same example in Vietnamese on the back');
      assert.ok(clean(html));
    },
    () => store.setCard(p.key, 'say', { ivl: 3, due: today() - 1, last: 'easy', prev: null }),
  );
});

test('new cards mix the 60 most common words and the 20 most useful patterns, at random', () => {
  const words = newWords('say').slice(0, 60).map(label);
  const pats = PATTERNS.filter((p) => isNew(store.card(p.key, 'say'))).slice(0, 20).map((p) => esc(p.sv));
  inPractice(
    () => {
      const shown = new Set();
      for (let i = 0; i < 40 && shown.size < 15 && $('#list').innerHTML.includes('data-act="reveal"'); i++) {
        shown.add(front());
        reveal();
        answerWith('easy');
      }
      assert.equal(shown.size, 15);
      assert.ok([...shown].every((s) => words.includes(s) || pats.includes(s)), [...shown].join(' | '));
      assert.ok([...shown].some((s) => pats.includes(s)) && [...shown].some((s) => words.includes(s)), 'both kinds');
    },
    () => {
      let seed = 7; // repeatable "random", set before the stack is built
      Math.random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    },
  );
});

test('Practice is the same mix whichever tab Browse was on', () => {
  tabTo('patterns');
  try {
    inPractice(() => assert.equal(front(), label(newWords('say')[0])));
  } finally {
    tabTo('words');
  }
});

test('the title row shows due and new counts', () => {
  const w = newWords('say').at(-1); // the least common word, made due below
  inPractice(
    () => {
      const t = today();
      const fresh = Math.min(store.doseLeft('say', t), newWords('say').length);
      assert.equal($('#progress').textContent, METIN.practice.counts(1, fresh), 'a card for a word no longer in the data counts nowhere');
      assert.equal(front(), label(w), 'due cards come first; the card for a word no longer in the data never does');
      reveal();
      answerWith('easy');
      assert.equal($('#progress').textContent, METIN.practice.counts(0, fresh));
      reveal();
      answerWith('easy');
      assert.equal($('#progress').textContent, METIN.practice.counts(1, fresh - 1), 'the new card, still being learned, is due today');
    },
    () => {
      const t = today();
      store.setCard(w.id, 'say', { ivl: 3, due: t - 1, last: 'easy', prev: null });
      store.setCard('food:gone', 'say', { ivl: 3, due: t - 2, last: 'easy', prev: null });
    },
  );
});

test('a new day starts a new dose', () => {
  const realNow = Date.now;
  const t = dayOf(realNow());
  const w = newWords('say').at(-1); // due tomorrow
  inPractice(
    () => {
      assert.ok($('#list').innerHTML.includes(METIN.practice.done), 'nothing left today');
      Date.now = () => realNow() + 30 * 3600e3; // the next morning at the earliest, summer time or not
      try {
        const later = dayOf(Date.now());
        document.fire('visibilitychange'); // the app comes back to the screen
        assert.equal(store.doseLeft('say', later), 15, 'the dose is back');
        assert.equal(front(), label(w), 'the queue is rebuilt, with the card due now');
        assert.equal($('#progress').textContent, METIN.practice.counts(1, 15));
      } finally {
        Date.now = realNow;
      }
    },
    () => {
      for (let i = 0; i < 15; i++) store.useDose('say', t);
      store.setCard(w.id, 'say', { ivl: 1, due: t + 1, last: 'hard', prev: null });
    },
  );
});

// ---------- the phone's back button ----------

const hist = historyStub;
const rawDepth = () => hist.entries.length - 1; // entries the app has pushed, traversals still pending
const depth = () => {
  hist.flush(); // let the browser finish what the app asked for
  return rawDepth();
};
const phoneBack = () => {
  hist.back();
  hist.flush();
};
const openWord = () => clickBlock('drinks:nước', true);
const sheetClick = (dataset) => $('#sheet-body').fire('click', { target: { closest: (s) => (s === '[data-act]' ? { dataset } : null) } });
const trClick = (dataset) => $('#translator').fire('click', { target: { closest: (s) => (s === '[data-act]' ? { dataset } : null) } });
const openBookFromWord = () => sheetClick({ act: 'book' });
const settle = () => {
  // Leave nothing open and no entries behind, whatever a failing test left.
  for (const d of ['#translator', '#book', '#help', '#sheet']) if ($(d).open) $(d).close();
  hist.left = false;
  assert.equal(depth(), 0, 'no entries left behind');
};

test('opening a word window pushes one entry with its id; back closes it and reopening works', () => {
  try {
    openWord();
    assert.equal(depth(), 1);
    assert.deepEqual(hist.entries.at(-1), { win: 'sheet', n: 1 });
    phoneBack();
    assert.ok(!$('#sheet').open, 'back closes the window');
    assert.equal(depth(), 0);
    assert.ok(!hist.left, 'and the app is still there');
    openWord();
    assert.ok($('#sheet').open && depth() === 1, 'reopens with one entry');
    phoneBack();
    assert.ok(!$('#sheet').open);
  } finally {
    settle();
  }
});

test('the book opened from a word window: back closes the book first, then the word window, then leaves', () => {
  try {
    openWord();
    openBookFromWord();
    assert.equal(depth(), 2);
    phoneBack();
    assert.ok(!$('#book').open && $('#sheet').open, 'the book is closed, the word window stays');
    assert.equal(depth(), 1);
    phoneBack();
    assert.ok(!$('#sheet').open);
    assert.equal(depth(), 0);
    assert.ok(!hist.left);
    phoneBack();
    assert.ok(hist.left, 'with nothing open, back leaves the app');
  } finally {
    settle();
  }
});

test('closing with the cross, the backdrop or Esc consumes the entry, so the next back acts on the next window', () => {
  const closers = {
    cross: () => sheetClick({ act: 'close' }),
    backdrop: () => $('#sheet').fire('click', { target: $('#sheet') }),
    esc: () => {
      $('#sheet').fire('cancel');
      $('#sheet').close();
    },
  };
  for (const [name, close] of Object.entries(closers)) {
    try {
      openWord();
      openBookFromWord();
      assert.equal(depth(), 2);
      phoneBack(); // closes the book
      assert.ok(!$('#book').open && $('#sheet').open && !hist.left);
      assert.equal(depth(), 1);
      close(); // closes the word window
      assert.ok(!$('#sheet').open, `${name} closes the word window`);
      assert.equal(depth(), 0, `${name} consumed its own entry`);
      phoneBack();
      assert.ok(hist.left, `${name}: the next back leaves the app instead of doing nothing`);
    } finally {
      settle();
    }
  }
});

test('closing the book with its cross leaves the word window as the topmost entry', () => {
  try {
    openWord();
    openBookFromWord();
    clickBook({ act: 'close' });
    assert.ok(!$('#book').open && $('#sheet').open);
    assert.equal(depth(), 1);
    phoneBack();
    assert.ok(!$('#sheet').open);
  } finally {
    settle();
  }
});

test('the translator and help close with back, also on top of each other', () => {
  try {
    openWord();
    $('#tr-btn').fire('click');
    assert.equal(depth(), 2);
    phoneBack();
    assert.ok(!$('#translator').open && $('#sheet').open);
    $('#tr-btn').fire('click');
    trClick({ act: 'close' });
    assert.equal(depth(), 1, 'the translator cross consumed its entry');
    $('#help-btn').fire('click');
    assert.equal(depth(), 2);
    phoneBack();
    assert.ok(!$('#help').open && $('#sheet').open);
    phoneBack();
    assert.ok(!$('#sheet').open);
  } finally {
    settle();
  }
});

test('back from a book section returns to the list, a second back closes the book', () => {
  try {
    $('#book-btn').fire('click');
    assert.equal(depth(), 1);
    clickBook({ act: 'open-section', id: 'wordorder' });
    assert.equal(depth(), 2, 'the section is a step of its own');
    phoneBack();
    assert.ok($('#book').open, 'the book is still open');
    assert.equal(bookRows(), BOK.length, 'on its list');
    assert.equal(depth(), 1);
    phoneBack();
    assert.ok(!$('#book').open);
    assert.equal(depth(), 0);
    assert.ok(!hist.left);
  } finally {
    settle();
    resetBook();
  }
});

test('the on-screen back in the book consumes the section entry; the phone back then closes the book', () => {
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: 'wordorder' });
    assert.equal(depth(), 2);
    clickBook({ act: 'back' });
    assert.equal(bookRows(), BOK.length);
    assert.equal(depth(), 1, 'no stale entry');
    phoneBack();
    assert.ok(!$('#book').open, 'the first phone back closes the book');
    assert.equal(depth(), 0);
  } finally {
    settle();
    resetBook();
  }
});

test('Next moves between sections without more entries; closing from a section takes all its entries', () => {
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: BOK[0].id });
    clickBook({ act: 'next', id: BOK[1].id });
    assert.equal(depth(), 2);
    clickBook({ act: 'close' });
    assert.equal(depth(), 0);
    $('#book-btn').fire('click'); // reopens on the section it was left on
    assert.equal(depth(), 2, 'window and section');
    phoneBack();
    assert.equal(bookRows(), BOK.length);
    phoneBack();
    assert.ok(!$('#book').open);
    assert.equal(depth(), 0);
  } finally {
    settle();
    resetBook();
  }
});

test('scans: back goes sentence, scan, scans list, then closes', () => {
  const scan = store.addScan([['Xin chào.', 'Cảm ơn.']]);
  store.saveExplanation('Xin chào.', { sv: 'Hej.', structure: '', words: [] });
  const hit = (cls, dataset) => (s) => (s === cls ? { dataset } : null);
  try {
    $('#scan-btn').fire('click');
    assert.equal(depth(), 1);
    sheetClick({ act: 'open-scan', id: scan.id });
    assert.equal(depth(), 2);
    $('#sheet-body').fire('click', { target: { closest: hit('.sent', { si: '0' }) } });
    assert.equal(depth(), 3);
    assert.ok($('#sheet-body').innerHTML.includes('Hej.'), 'the sentence is showing');
    phoneBack();
    assert.ok($('#sheet-body').innerHTML.includes('Cảm ơn.'), 'back on the scan');
    assert.equal(depth(), 2);
    sheetClick({ act: 'back' }); // the on-screen back: scan to list
    assert.ok($('#sheet-body').innerHTML.includes('data-act="open-scan"'), 'on the scans list');
    assert.equal(depth(), 1, 'no stale entry');
    phoneBack();
    assert.ok(!$('#sheet').open);
    assert.equal(depth(), 0);
  } finally {
    settle();
    store.deleteScan(scan.id);
  }
});

// ---------- back button: fixes from review ----------

test('after a reload the entries left over from before are walked back; the next back leaves the app', () => {
  assert.equal(leftoverBefore, 2, 'the page started on two leftover entries');
  assert.equal(leftoverAfter, 0, 'the app walked back to the first entry');
  assert.ok(!hist.left);
  assert.equal(depth(), 0);
  phoneBack();
  assert.ok(hist.left, 'no leftover entry swallows the back press');
  hist.left = false;
});

test('the on-screen back and then the cross before the browser answers keep screen and history in step', () => {
  try {
    openWord();
    openBookFromWord();
    clickBook({ act: 'open-section', id: 'wordorder' });
    assert.equal(depth(), 3);
    clickBook({ act: 'back' });
    clickBook({ act: 'close' }); // before the first traversal has finished
    assert.ok(!$('#book').open && $('#sheet').open);
    hist.flush();
    assert.equal(rawDepth(), 1);
    assert.ok($('#sheet').open, 'the word window was not closed by a stray traversal');
    assert.ok(!hist.left);
    phoneBack();
    assert.ok(!$('#sheet').open);
    assert.equal(depth(), 0);
    assert.ok(!hist.left);
  } finally {
    settle();
    resetBook();
  }
});

test('two crosses in a row before the browser answers never go below the first entry', () => {
  try {
    openWord();
    openBookFromWord();
    clickBook({ act: 'open-section', id: 'wordorder' });
    clickBook({ act: 'close' });
    sheetClick({ act: 'close' });
    assert.ok(!$('#book').open && !$('#sheet').open);
    hist.flush();
    assert.equal(rawDepth(), 0);
    assert.ok(!hist.left, 'the app was not left');
  } finally {
    settle();
    resetBook();
  }
});

test('closing and reopening before the browser answers leaves one entry for the open window', () => {
  try {
    openWord();
    sheetClick({ act: 'close' });
    openWord();
    hist.flush();
    assert.ok($('#sheet').open);
    assert.equal(rawDepth(), 1);
    assert.deepEqual(hist.entries.at(-1), { win: 'sheet', n: 1 });
    phoneBack();
    assert.ok(!$('#sheet').open);
    assert.equal(depth(), 0);
  } finally {
    settle();
  }
});

// Android Chrome sends the back press to an open dialog as a `cancel` request first.
const cancel = (id) => {
  const result = { prevented: false };
  $(id).fire('cancel', { preventDefault: () => (result.prevented = true) });
  return result;
};

test('a back request (cancel) on a book section shows the list; on the list it lets the book close', () => {
  try {
    $('#book-btn').fire('click');
    clickBook({ act: 'open-section', id: 'wordorder' });
    assert.equal(depth(), 2);
    assert.ok(cancel('#book').prevented, 'the dialog is kept open');
    assert.ok($('#book').open);
    assert.equal(bookRows(), BOK.length, 'the list is showing');
    assert.equal(depth(), 1, 'one entry less');
    const e2 = cancel('#book');
    assert.ok(!e2.prevented, 'on the list the cancel is allowed');
    $('#book').close(); // what the browser does next
    assert.equal(depth(), 0);
    assert.ok(!hist.left);
  } finally {
    settle();
    resetBook();
  }
});

test('a back request (cancel) on a scan sentence shows the scan, then the list, then closes', () => {
  const scan = store.addScan([['Xin chào.']]);
  store.saveExplanation('Xin chào.', { sv: 'Hej.', structure: '', words: [] });
  try {
    $('#scan-btn').fire('click');
    sheetClick({ act: 'open-scan', id: scan.id });
    $('#sheet-body').fire('click', { target: { closest: (s) => (s === '.sent' ? { dataset: { si: '0' } } : null) } });
    assert.equal(depth(), 3);
    assert.ok(cancel('#sheet').prevented);
    assert.ok($('#sheet').open && $('#sheet-body').innerHTML.includes('class="sent'), 'back on the scan');
    assert.equal(depth(), 2);
    assert.ok(cancel('#sheet').prevented);
    assert.ok($('#sheet-body').innerHTML.includes('data-act="open-scan"'), 'on the scans list');
    assert.equal(depth(), 1);
    assert.ok(!cancel('#sheet').prevented, 'on the list the sheet may close');
  } finally {
    settle();
    store.deleteScan(scan.id);
  }
});

// A photo read takes a while, and the reader may open the translator meanwhile. The stubs stand in
// for the phone's canvas and the AI: the read waits at the AI until `finish()` sends its answer.
function photoRead() {
  const was = {
    createImageBitmap: globalThis.createImageBitmap,
    FileReader: globalThis.FileReader,
    fetch: globalThis.fetch,
    createElement: document.createElement,
    keys: { ...store.settings.keys },
    scans: store.scans,
  };
  let answer;
  const reply = new Promise((resolve) => (answer = resolve));
  globalThis.createImageBitmap = async () => ({ width: 100, height: 100, close() {} });
  document.createElement = () => ({ getContext: () => ({ drawImage() {} }), toBlob: (done) => done({}) });
  globalThis.FileReader = class {
    readAsDataURL() {
      this.result = 'data:image/jpeg;base64,AAAA';
      this.onload();
    }
  };
  globalThis.fetch = () => reply;
  store.settings.keys = { ...store.settings.keys, gemini: 'test-key' };
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
  const text = JSON.stringify({ paragraphs: [['Xin chào.']] });
  return {
    async start() {
      $('#sheet-body').fire('change', { target: { matches: (s) => s === 'input[type="file"]', files: [{}], value: '' } });
      await tick();
    },
    async finish() {
      answer({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) });
      await tick();
    },
    async undo() {
      await this.finish(); // a read still waiting ends here, so its timer does not keep the test alive
      Object.assign(globalThis, { createImageBitmap: was.createImageBitmap, FileReader: was.FileReader, fetch: was.fetch });
      document.createElement = was.createElement;
      store.settings.keys = was.keys;
      store.setScans(was.scans);
    },
  };
}

test('a read that finishes while the sheet is on top opens the new scan, as a step of its own', async () => {
  const read = photoRead();
  try {
    $('#scan-btn').fire('click');
    await read.start();
    await read.finish();
    assert.ok($('#sheet-body').innerHTML.includes('class="sent'), 'the new scan is showing');
    assert.equal(depth(), 2);
    phoneBack();
    assert.ok($('#sheet-body').innerHTML.includes('data-act="open-scan"'), 'back shows the list');
    phoneBack();
    assert.ok(!$('#sheet').open);
    assert.equal(depth(), 0);
  } finally {
    await read.undo();
    settle();
  }
});

// The read used to step the scans list on to the new scan even under the translator: that step's
// entry sat above the translator's, closing the translator left its entry behind, and the second
// back then took the sheet's entry too, leaving the sheet open with no entry under it.
test('a photo read that finishes under the translator: closing it, then back, back closes the sheet, then leaves', async () => {
  const read = photoRead();
  try {
    $('#scan-btn').fire('click');
    await read.start();
    $('#tr-btn').fire('click');
    assert.equal(depth(), 2);
    await read.finish();
    trClick({ act: 'close' });
    assert.equal(depth(), 1, "only the sheet's entry is left");
    assert.ok($('#sheet').open, 'the sheet is back');
    assert.ok($('#sheet-body').innerHTML.includes(store.scans[0].id), 'its list has the new scan');
    assert.ok(!$('#sheet-body').innerHTML.includes('class="sent'), 'and is still the list');
    phoneBack();
    assert.ok(!$('#sheet').open, 'back closes the sheet');
    assert.equal(depth(), 0);
    assert.ok(!hist.left, 'and the app is still there');
    phoneBack();
    assert.ok(hist.left, 'the next back leaves the app');
  } finally {
    await read.undo();
    settle();
  }
});

test('the same with back as a close request (Android Chrome 120+): back closes the sheet, then leaves', async () => {
  const read = photoRead();
  try {
    $('#scan-btn').fire('click');
    await read.start();
    $('#tr-btn').fire('click');
    await read.finish();
    trClick({ act: 'close' });
    assert.equal(depth(), 1, "only the sheet's entry is left");
    assert.ok(!cancel('#sheet').prevented, 'on the list the sheet may close');
    $('#sheet').close(); // what the browser does next
    assert.equal(depth(), 0);
    assert.ok(!hist.left);
    phoneBack(); // no dialog is open: a plain back
    assert.ok(hist.left, 'the next back leaves the app');
  } finally {
    await read.undo();
    settle();
  }
});
