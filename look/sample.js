// Made-up work, for pictures only. Never copy this into an app.
// It also shows how each part of page.html gets filled.
//   look-check look/page.html out --run look/sample.js --craft video
import { lastChat, part, permissionCard, remember, stepLine, wave } from './parts.js';
const craft = window.lookCraft ?? 'video', $ = (id) => document.getElementById(id);
const accents = { video: '#f2a444', music: '#b8304f', code: '#225692', writing: '#2f4b8f', people: '#1f6b45', business: '#0b5f7a' };
document.documentElement.style.setProperty('--pick', accents[craft]);
const clone = (id, texts = {}) => { const n = part(id); for (const [s, t] of Object.entries(texts)) n.querySelector(s).textContent = t; return n; };

/** A little drawing to stand in for a still. */
function still(n) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, 230); [['#7b3f1d', '#f0b35c'], ['#3d3553', '#e08a5a'], ['#8a4a1c', '#f7c873'], ['#27465a', '#e3a56b'], ['#5b3a52', '#f2b98a']][n % 5].forEach((v, i) => sky.addColorStop(i, v));
  x.fillStyle = sky; x.fillRect(0, 0, 640, 360);
  x.fillStyle = '#fff1cf'; x.beginPath(); x.arc(150 + n * 90, 190, 44, 0, 7); x.fill();
  x.fillStyle = '#4a2715'; x.beginPath(); x.moveTo(0, 230); for (let i = 0; i <= 640; i += 20) x.lineTo(i, 205 + Math.sin(i / 70 + n * 2) * 26); x.lineTo(640, 360); x.lineTo(0, 360); x.fill();
  x.fillStyle = '#6d3b1c'; x.fillRect(0, 245, 640, 115);
  x.fillStyle = 'rgb(255 236 190 / .7)'; for (let i = 0; i < 6; i++) x.fillRect(110 + n * 90 + i * 9, 256 + i * 15, 86 - i * 12, 4);
  if (n % 2 === 0) { x.fillStyle = '#1d0f08'; x.beginPath(); x.moveTo(380, 268); x.lineTo(500, 268); x.lineTo(478, 296); x.lineTo(402, 296); x.fill(); x.beginPath(); x.moveTo(436, 262); x.lineTo(436, 160); x.lineTo(494, 262); x.fill(); }
  return c.toDataURL('image/jpeg', 0.85);
}

const work = {
  video: { folder: 'harbour-film', heading: 'What are we cutting today?', starters: ['Turn my notes into a shot list', 'Go through harbour-01.mp4 and the rest, and suggest an order', 'Write three titles for this from my notes'],
    chats: ['Open on the boat', 'Trim the voiceover so it ends before the gulls', 'Captions for the short cut', 'What to shoot Sunday'], ask: 'Open on harbour-03.mp4 from 0:42 and move the other shots around it.', did: ['edit', 'shots.md', '3 lines moved'],
    reply: '<p>The boat opens the film now, and the pier walk drops to shot 4.</p><p>One snag. The voiceover says “before sunrise” and your note on this clip says the sun’s up. Want me to change that line?</p>', chip: 'harbour-03.mp4 at 0:42', next: 'Hold on this until the boat passes the light', card: { command: 'mv shots.md shots-old.md && cp cut-2.md shots.md', why: 'Swap in the new shot order' } },
  music: { folder: 'slow-ferry', heading: 'What are we working on tonight?', starters: ['Turn my notes into a list for tonight', 'Give me three plainer second verses', 'Put these songs in an order'],
    chats: ['Tonight’s mix list', 'Second verse, plainer', 'Track order for the EP', 'Notes for the drummer'], ask: 'Turn my notes on v3 into a list for tonight, quickest first.', did: ['edit', 'notes.md', '3 to do'],
    reply: '<p>I can’t hear the track, so this comes from your notes. Quickest first:</p><ol><li>0:48 Kick is sitting on the vocal</li><li>2:41 Keep this take, just mark it</li><li>1:32 Bridge drags. Try it two bars shorter</li></ol>', chip: 'slow-ferry-v3.wav, 1:32 to 1:48', next: 'Give me three ways to shorten this bridge', card: { file: 'notes.md', was: '1:32 Bridge drags', now: '1:32 Bridge drags. Try two bars shorter' } },
  code: { folder: 'seed-swap', heading: 'What are we fixing in seed-swap?', starters: ['Why is search slow?', 'Add a test for the pickup page', 'Explain src/pickups.js to me'],
    chats: ['Reminder goes out twice', 'Add a waiting list', 'Why is search slow?', 'Tidy the pickup page'], ask: 'People get two reminders when they change their pickup time. Find out why and fix it.', did: ['edit', 'src/pickups.js', '+2 −1'],
    reply: '<p>Changing the time booked a new reminder and never cancelled the old one. Fixed in <code>pickups.js</code>, with a test that changes the time twice.</p>', chip: 'pickups.js, line 42', next: 'What happens here if there was no reminder yet?', card: { command: 'npm test', why: 'Run the project’s tests' } },
  writing: { folder: 'the-night-baker', heading: 'What are we working on in the-night-baker?', starters: ['Read chapter-04.md and tell me where it drags', 'Check the ages and dates in my notes', 'Give me two plainer versions of a sentence'],
    chats: ['The missing loaf', 'Does chapter 3 drag?', 'Ages and dates', 'Back cover, 80 words'], ask: 'This sentence is doing too much. Two plainer versions, same facts.', did: ['read', 'chapter-04.md', ''],
    reply: '<ol><li>Tonight a fifth loaf was missing. Nobody had knocked, and the door was still locked.</li><li>Nobody had knocked. The door was still locked. A fifth loaf was gone.</li></ol><p>The first is closer to how the rest of the page sounds. I haven’t touched the file.</p>', chip: 'chapter-04.md, 1 sentence', next: 'Use the first one, but keep the word odd', card: { file: 'chapter-04.md', was: 'Tonight there was a fifth loaf missing, which was odd because nobody had knocked.', now: 'Tonight a fifth loaf was missing. Nobody had knocked.' } },
  people: { folder: 'team-notes', heading: 'Who are you talking to next?', starters: ['What did I say I’d do for Tobin?', 'Who haven’t I talked to this month?', 'Help me plan a first week for someone new'],
    chats: ['Before Tobin at 2', 'Who haven’t I talked to?', 'Plan for the new starter', 'Say no to the extra work'], ask: 'I’m talking to Tobin at 2. What did I say I’d do last time?', did: ['read', 'tobin-achebe.md', ''],
    reply: '<p>Two things, from your note on 9 December:</p><ol><li>Send him the release checklist. Still open.</li><li>Move his Friday call. Done.</li></ol><p>He also asked to run the spring release, and there’s no answer in your notes.</p>', chip: 'tobin-achebe.md', next: 'Help me say yes, with one condition', card: { file: 'meetings/tobin.md', isNew: true, now: 'Say yes to the spring release, if June covers support that week' } },
  business: { folder: 'bike-workshop', heading: 'What do you need to know about the shop?', starters: ['Which weeks did parts cost the most?', 'Write a quote for the school', 'What did we decide on Monday?'],
    chats: ['Parts over a third?', 'Quote for the school', 'The late wheel reply', 'Winter opening hours'], ask: 'Which weeks did parts cost more than a third of what we took in?', did: ['read', 'november.csv', '4 rows'],
    reply: '<ol><li>10 Nov: 910 of 2,170, so 42%</li><li>24 Nov: 720 of 2,050, so 35%</li></ol><p>Those two. The file doesn’t say why. Was there a big order around the 10th?</p>', chip: 'november.csv, week of 10 Nov', next: 'Yes, wheels for the school. Leave that order out', card: { file: 'week.md', was: 'Waiting on', now: 'Waiting on: the school’s answer about wheels' } },
}[craft];

/* The chats */
$('welcome').querySelector('h2').textContent = work.heading;
for (const s of work.starters) $('welcome').append(clone('t-starter', { button: s }));
$('folder').innerHTML = `<option>${work.folder}</option>`; $('mode').innerHTML = '<option>Asks first</option>'; $('tool').lastElementChild.textContent = 'Claude';
const chat = (n) => {
  remember(n >= 0 ? String(n) : '');
  $('welcome').hidden = n >= 0; $('log').hidden = n < 0; $('title').textContent = n < 0 ? 'New chat' : work.chats[n]; $('log').replaceChildren(); $('chips').replaceChildren(); $('message').value = '';
  $('chats').querySelectorAll('.chat').forEach((c, i) => c.classList.toggle('on', i === n));
  if (n < 0) return;
  $('log').append(clone('t-mine', { div: work.ask }));
  if (n === 1) { $('log').lastElementChild.textContent = 'Go ahead and save it.'; $('log').append(permissionCard({ folderName: work.folder, ...work.card }, () => {})); return; }
  const [kind, commandOrPath, more] = work.did, step = stepLine({ type: 'tool', kind, commandOrPath, status: 'done' }); step.querySelector('.more').textContent = more; $('log').append(step);
  $('log').append(part('t-reply')); $('log').lastElementChild.innerHTML = work.reply;
  $('chips').append(clone('t-chip', { 'span span': work.chip })); $('message').value = work.next;
};
work.chats.forEach((c, n) => { const li = clone('t-chat', { span: c }); const b = li.querySelector('button'); if (n === 1) { b.classList.add('needs'); b.querySelector('.state').hidden = false; } b.onclick = () => chat(n); $('chats').append(li); });
$('new-chat').onclick = () => chat(-1); chat(+(lastChat(['0', '1', '2', '3']) ?? 0));

/* The panel */
const name = { video: 'Clips', music: 'Tracks', code: 'Changes', writing: 'Draft', people: 'People', business: 'Numbers' }[craft];
document.querySelector('.tabs').innerHTML = `<button role="tab" aria-selected="true">${name}</button>`;
const files = $('files'); files.append(part(`p-${name.toLowerCase()}`)); const f = (s) => files.querySelector(s);
const slide = (at) => { const r = f('input[type=range]'); r.value = at * 10; r.style.setProperty('--at', `${at}%`); };
if (craft === 'video') {
  f('video').poster = still(2); f('.at').textContent = '0:42'; f('.of').textContent = '1:18'; slide(54); f('.where').textContent = 'harbour-03.mp4 at 0:42';
  [['harbour-01.mp4', '0:34', '212 MB'], ['harbour-02.mp4', '1:05', '406 MB'], ['harbour-03.mp4', '1:18', '487 MB'], ['pier-walk-second-try-with-the-gulls.mp4', '0:51', '318 MB'], ['gulls.mp4', '0:19', '118 MB']].forEach(([a, b, c], n) => {
    const li = clone('t-clip', { '.name': a, '.length': b, '.size': c }); li.querySelector('img').src = still(n); if (n === 2) li.querySelector('.row').classList.add('on'); f('.rows').append(li); });
}
if (craft === 'music') {
  f('.file').textContent = 'slow-ferry-v3.wav'; f('.count').textContent = '3 notes'; f('.at').textContent = '1:36'; f('.of').textContent = '3:24'; f('.loop-button span').textContent = 'Loop 1:32 to 1:48'; f('.play use').setAttribute('href', '#i-pause');
  wave(f('.wave'), Array.from({ length: 92 }, (_, i) => 0.18 + 0.62 * Math.abs(Math.sin(i / 9) * Math.cos(i / 3.1)) + (i % 7) * 0.02), { at: 0.47, from: 0.45, to: 0.53, pins: [0.235, 0.45, 0.79] });
  [['0:48', 'Kick is sitting on the vocal'], ['1:32', 'Bridge drags. Two bars shorter?'], ['2:41', 'Keep this take']].forEach(([a, b], n) => { const li = clone('t-timed', { time: a, '.name': b }); if (n === 1) li.querySelector('.row').classList.add('on'); f('.notes').append(li); });
  [['slow-ferry-v3.wav', '3:24'], ['slow-ferry-v2.wav', '3:31'], ['harbour-lights-rough.wav', '2:58'], ['kitchen-idea.m4a', '0:47']].forEach(([a, b], n) => { const li = clone('t-file', { '.name': a, '.end': b }); if (!n) li.querySelector('.row').classList.add('on'); f('.files').append(li); });
}
if (craft === 'code') {
  [['src/pickups.js', 2, 1], ['src/reminders.js', 6, 0], ['test/pickups.test.js', 5, 0]].forEach(([a, p, m], n) => { const li = clone('t-file', { '.name': a }); li.querySelector('.end').innerHTML = `<span style="color:var(--green)">+${p}</span>&ensp;<span class="red">−${m}</span>`; if (!n) li.querySelector('.row').classList.add('on'); f('.files').append(li); });
  const diff = (title, lines) => { const d = clone('t-diff', { h3: title }); for (const [n, s, t, on] of lines) { const l = part('t-line'), b = l.firstElementChild; [n, s, t].forEach((v, i) => (b.children[i].textContent = v)); b.className = on ? 'on' : { '+': 'plus', '−': 'minus' }[s] ?? ''; d.querySelector('.diff').append(l); } f('.scroll').append(d); };
  diff('src/pickups.js', [[39, '', 'export async function movePickup(id, when) {'], [40, '', '  const pickup = await find(id);'], [41, '', '  const moved = { ...pickup, when };'], [42, '−', '  remind(moved);'], [42, '+', '  await cancelReminder(pickup.id);', 1], [43, '+', '  await remind(moved);'], [44, '', '  return save({ ...moved, changedAt: Date.now(), changedBy: pickup.member });'], [45, '', '}']]);
  diff('test/pickups.test.js', [[12, '+', "test('moving twice sends one', async () => {"], [13, '+', "  await movePickup(7, 'Sat 10:00');"], [14, '+', "  await movePickup(7, 'Sun 14:00');"], [15, '+', '  assert.equal(outbox.length, 1);'], [16, '+', '});']]);
}
if (craft === 'writing') {
  f('.file').textContent = 'chapter-04.md'; f('.count').textContent = '1,284 words'; f('.point').disabled = false; f('.where').textContent = 'Changed 2 minutes ago';
  f('.sheet').innerHTML = '<h2>Four</h2><p>The ovens came on at two. Marta liked the hour before that, when the street belonged to the cats and the only light on it was hers.</p><p>She’d stopped counting loaves years ago. Her hands did it. Sixty on a weekday, ninety before a holiday, and four by the back door for whoever needed them and didn’t want to say so.</p><p><mark>Tonight there was a fifth loaf missing, which was odd because nobody had knocked and the door, which she had locked herself, was still locked.</mark></p><p>She looked at the shelf for a while. Then she put the kettle on, and got down two cups.</p><p>It was twenty past three when the stairs creaked.</p>';
}
if (craft === 'people') {
  [['TA', 'Tobin Achebe', 'Release lead, last talked 9 Dec', 'Today', '1 open'], ['IK', 'Ines Kowal', 'Support, last talked 3 Dec', 'Thu', '2 open'], ['MV', 'Marisol Vance', 'Design, last talked 11 Dec', 'Next Mon', 'Nothing open'], ['DH', 'Dev Harrow', 'New starter, last talked 15 Dec', 'Next Tue', '3 open']].forEach(([i, a, b, c, d], n) => { const li = clone('t-person', { '.who': i, '.name b': a, '.name small': b, '.end b': c, '.end small': d }); if (!n) li.querySelector('.row').classList.add('on'); f('.files').append(li); });
  f('.file').textContent = 'tobin-achebe.md'; f('.note').innerHTML = '<b>9 December</b><p>Asked to run the spring release. Didn’t answer yet.</p><p>Wants fewer calls on Fridays.</p>';
  [['Send him the release checklist', 0], ['Move his Friday call', 1]].forEach(([t, done]) => { const l = clone('t-todo', { span: t }); l.querySelector('input').checked = done; f('.note').append(l); });
}
if (craft === 'business') {
  f('.file').textContent = 'november.csv'; f('.count').textContent = 'File from 1 Dec'; f('.where').textContent = '4 rows counted, none skipped';
  const row = (cells, tag = 'td') => cells.map((c) => `<${tag}>${c}</${tag}>`).join(''), rows = [['3 Nov', 21, 640, '1,470', '2,110'], ['10 Nov', 18, 910, '1,260', '2,170'], ['17 Nov', 24, 780, '1,680', '2,460'], ['24 Nov', 19, 720, '1,330', '2,050']];
  f('thead tr').innerHTML = row(['Week', 'Jobs', 'Parts', 'Labour', 'Total'], 'th'); f('tbody').innerHTML = rows.map((r, n) => `<tr class="${n === 1 ? 'on' : ''}">${row(r)}</tr>`).join(''); f('tfoot tr').innerHTML = row(['Total', 82, '3,050', '5,740', '8,790']); f('.chart').textContent = 'Total by week';
  rows.forEach((r, n) => { const b = clone('t-bar', { span: r[4] }); b.querySelector('.quiet').textContent = r[0]; const v = +r[4].replace(',', '') / 2460; b.firstElementChild.style.setProperty('--v', v); if (n === 1) b.firstElementChild.classList.add('on'); f('.bars').append(b); });
}
