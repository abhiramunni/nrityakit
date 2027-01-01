// NrityaKit QA — jsdom.
// Hand-checked: 10 cycles Adi(8) at 80bpm = 10*8/80 = 1 minute. 20 cycles Rupaka(6) at 60 = 2 min.
// Plans: 20=4+3+8+3+2, 30=5+5+12+5+3, 45=7+7+18+9+4, 60=8+10+24+12+6.
// Seed: sessions yesterday 30 + 2 days ago 45 + 4 days ago 20 => week 95, streak 2, total 3.
const fs = require('fs');
const { JSDOM } = require('../sundown/node_modules/jsdom');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const errors = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  url: 'https://abhiramunni.github.io/nrityakit/',
  pretendToBeVisual: true,
  beforeParse(w) {
    w.addEventListener('error', e => errors.push(e.message));
    w.HTMLElement.prototype.scrollIntoView = function () {};
  }
});
const d = dom.window.document, $ = id => d.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const state = () => JSON.parse(dom.window.localStorage.getItem('nrityakit_v1') || '{}');
const fire = (el, t) => el.dispatchEvent(new dom.window.Event(t, { bubbles: true }));

(async () => {
  await sleep(150);
  ok($('introTitle').querySelectorAll('span').length === 9, 'intro 9 letters NRITYAKIT');
  $('intro').click();
  ok($('intro').classList.contains('open'), 'intro curtain opens on tap');
  await sleep(1250);
  ok($('intro').classList.contains('done'), 'intro done');
  ok($('coach').classList.contains('show'), 'coach opens first visit');
  ok($('coachStep').textContent === 'Step 1 of 3', 'coach step 1');
  $('coachBtn').click(); $('coachBtn').click();
  ok($('coachBtn').textContent === 'Start practising', 'coach final label');
  $('coachBtn').click();
  ok(!$('coach').classList.contains('show'), 'coach closes');
  ok(state().seen === true, 'seen persisted');

  const N = dom.window.__nritya;
  ok(N.TALAS.length === 5, '5 talas');
  ok(N.ADAVU.length === 8, '8 adavus');
  ok(N.MUDRAS.length === 12, '12 mudras');
  ok(new Set(N.MUDRAS.map(m => m.name)).size === 12, 'mudra names unique');
  ok(N.cycleMinutes(10, 8, 80) === 1, '10 cycles Adi at 80 = 1 min');
  ok(N.cycleMinutes(20, 6, 60) === 2, '20 cycles Rupaka at 60 = 2 min');
  [20, 30, 45, 60].forEach(m => {
    const p = N.planFor(m);
    ok(p.length === 5 && p.reduce((a, b) => a + b.mins, 0) === m, 'plan ' + m + ' sums to ' + m);
  });

  // seed stats
  ok($('statSessions').textContent === '3', 'seed 3 sessions, got ' + $('statSessions').textContent);
  ok($('statMinutes').textContent === '95', 'seed week 95 min, got ' + $('statMinutes').textContent);
  ok($('statStreak').textContent === '2', 'seed streak 2, got ' + $('statStreak').textContent);
  ok($('statQuiz').textContent === '—', 'quiz best empty');

  // tala defaults: Adi 8 dots, verdict 1 minute
  ok(d.querySelectorAll('.beat-dot').length === 8, 'Adi ring 8 dots');
  ok(d.querySelector('.beat-dot.samam').textContent === '1', 'samam is beat 1');
  ok($('talaVerdict').textContent.includes('1 minutes') || $('talaVerdict').textContent.includes('about 1'), 'verdict 1 min: ' + $('talaVerdict').textContent);
  ok($('grouping').querySelectorAll('span').length === 3, 'Adi 3 groups');

  // switch tala to Rupaka
  $('talaSelect').value = 'rupaka'; fire($('talaSelect'), 'change');
  ok(d.querySelectorAll('.beat-dot').length === 6, 'Rupaka ring 6 dots');
  ok($('grouping').textContent.includes('Drutam'), 'Rupaka grouping shown');

  // bpm + cycles verdict: 20 cycles x 6 at 60 = 2 min
  $('bpm').value = '60'; fire($('bpm'), 'input');
  $('cycles').value = '20'; fire($('cycles'), 'input');
  ok($('bpmLabel').textContent === '60', 'bpm label 60');
  ok($('talaVerdict').textContent.includes('2 minutes'), 'verdict 2 minutes: ' + $('talaVerdict').textContent);

  // start/stop metronome (60bpm => first beat immediate)
  $('talaToggle').click();
  ok($('talaToggle').textContent === 'Stop tala', 'tala running label');
  ok($('beatNow').textContent === '1', 'first beat is samam');
  ok($('cycleNow').textContent === 'Cycle 1', 'cycle 1');
  ok(d.querySelector('.beat-dot.now').textContent === '1', 'samam dot lit');
  $('talaToggle').click();
  ok($('talaToggle').textContent === 'Start tala', 'tala stopped label');

  // adavu filter + mastery + practised
  ok(d.querySelectorAll('.adavu').length === 8, '8 adavu cards');
  d.querySelector('[data-filter="Foundation"]').click();
  ok(d.querySelectorAll('.adavu').length === 2, '2 foundation adavus');
  d.querySelector('[data-filter="All"]').click();
  d.querySelector('[data-star="tatta:3"]').click();
  ok(state().mastery.tatta === 3, 'mastery 3 persisted');
  ok(d.querySelectorAll('[data-star^="tatta:"].on, .adavu .stars button.on').length >= 3, 'stars lit');
  d.querySelector('[data-practised="natta"]').click();
  ok((state().practiced[N.todayStr(0)] || []).includes('natta'), 'practised today persisted');
  ok(d.querySelector('[data-practised="natta"]').textContent.includes('Practised today'), 'practised label');

  // hold checks + preset + start/pause/reset
  ok(d.querySelectorAll('[data-check]').length === 5, '5 hold checks');
  d.querySelector('[data-check="0"]').click();
  ok($('holdVerdict').textContent.includes('1 of 5'), 'hold verdict counts');
  d.querySelector('[data-hold="30"]').click();
  ok($('holdTime').textContent === '30', 'hold preset 30');
  $('holdToggle').click();
  ok($('holdToggle').textContent === 'Pause', 'hold running');
  await sleep(600);
  ok(+$('holdTime').textContent <= 30, 'hold counting down');
  $('holdToggle').click();
  ok($('holdToggle').textContent === 'Start hold', 'hold paused');
  $('holdReset').click();
  ok($('holdTime').textContent === '30', 'hold reset to 30');

  // flashcards
  ok($('flashName').textContent === 'Pataka', 'first card Pataka');
  ok($('flashCount').textContent === 'Card 1 of 12', 'card count');
  $('flash').click();
  ok($('flash').classList.contains('flipped'), 'card flips');
  ok($('flashUse').textContent.includes('Used for'), 'card back use');
  $('flashNext').click();
  ok($('flashName').textContent === 'Tripataka', 'next card');
  ok(!$('flash').classList.contains('flipped'), 'next card unflipped');
  $('flashPrev').click();
  ok($('flashName').textContent === 'Pataka', 'prev card');
  $('flashKnown').click();
  ok(state().known.includes('Pataka'), 'known persisted');
  ok($('knownCount').textContent.includes('1 of 12'), 'known count text');
  $('flashShuffle').click();
  ok($('flashCount').textContent === 'Card 1 of 12', 'shuffle resets to card 1');

  // quiz: answer one question correctly by reading the prompt meaning
  $('quizStart').click();
  ok(d.querySelectorAll('#quizOpts button').length === 4, 'quiz 4 options');
  const q = $('quizQ').textContent;
  const answer = N.MUDRAS.find(m => q.includes(m.meaning));
  ok(!!answer, 'quiz answer identifiable from meaning');
  d.querySelector('[data-opt="' + answer.name + '"]').click();
  ok($('quizScore').textContent === 'Score 1 / 1', 'quiz score 1/1, got ' + $('quizScore').textContent);
  ok($('quizMsg').textContent.includes('Correct'), 'quiz correct message');

  // session plan
  ok(d.querySelectorAll('.plan-item').length === 5, 'plan 5 blocks');
  ok($('planProgress').textContent.includes('30 min total'), 'plan default 30');
  d.querySelector('[data-mins="45"]').click();
  ok(state().planMins === 45, 'plan mins persisted');
  ok($('planProgress').textContent.includes('45 min total'), 'plan 45 text');
  d.querySelector('[data-plan="0"]').click();
  ok($('planProgress').textContent.includes('1 of 5'), 'plan tick counts');
  const beforeLog = state().sessions.length;
  $('logPlan').click();
  ok(state().sessions.length === beforeLog + 1, 'plan logged');
  ok(state().sessions[state().sessions.length - 1].minutes === 45, 'logged 45 minutes');
  ok($('statStreak').textContent === '3', 'streak now 3 (today+yesterday+day before), got ' + $('statStreak').textContent);

  // manual log with HTML injection attempt
  $('logMins').value = '15';
  $('logFocus').value = '<img src=x onerror=alert(1)>';
  $('logAdd').click();
  ok(!$('logList').querySelector('img'), 'focus HTML escaped, no img injected');
  ok($('logList').textContent.includes('15 min'), 'manual entry shown');

  // remove samples keeps user entries
  const userCount = state().sessions.filter(s => !s.sample).length;
  $('removeSamples').click();
  ok(state().sessions.length === userCount && userCount === 2, 'samples removed, 2 user entries kept, got ' + state().sessions.length);
  ok(!state().sessions.some(s => s.sample), 'no samples left');

  // delete one entry
  d.querySelector('[data-del]').click();
  ok(state().sessions.length === 1, 'delete works');

  // guides
  ok(d.querySelectorAll('.guide').length === 6, '6 guides');

  // erase two-tap
  $('eraseAll').click();
  ok($('eraseAll').textContent.includes('Tap again'), 'erase armed');
  ok(state().sessions.length === 1, 'not erased on first tap');
  $('eraseAll').click();
  ok(state().sessions.length === 0, 'erased on second tap');
  ok(state().seen === true, 'seen survives erase');

  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace(/✓/g, '')), 'no pictographic emoji');
  ok(html.includes('nrityakit-hero.webp') && html.includes('nrityakit-flatlay.webp'), 'both photos referenced');
  ok(errors.length === 0, 'zero uncaught errors: ' + errors.join('; '));

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
