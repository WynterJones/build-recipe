// The small behaviors that are easy to get wrong. Copy this file, then use what you need.
// No framework and nothing to install. parts.test.mjs checks the parts that decide something.

const $ = (id) => document.getElementById(id);
export const part = (id) => $(id).content.cloneNode(true);
export const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

/** Light or dark, the chat list, the panel and the message box. */
export function start() {
  const app = $('app'), theme = $('theme'), message = $('message');
  const look = (v) => { v ? (document.documentElement.dataset.theme = v) : delete document.documentElement.dataset.theme; localStorage.setItem('theme', v); };
  theme.value = localStorage.getItem('theme') ?? ''; look(theme.value); theme.onchange = () => look(theme.value);
  const panel = (open) => { app.dataset.panel = open ? 'open' : 'closed'; $('panel').hidden = !open; $('show-panel').hidden = open; };
  $('hide-panel').onclick = () => panel(false);
  $('show-panel').onclick = () => panel(true);
  $('show-list').onclick = (e) => { e.stopPropagation(); app.dataset.list = app.dataset.list === 'open' ? '' : 'open'; };
  document.addEventListener('click', (e) => { if (!e.target.closest('.strip, #theme')) app.dataset.list = ''; });
  addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey)) return;
    if (e.key === '\\') { e.preventDefault(); panel(app.dataset.panel !== 'open'); }
    if (e.key === 'n') { e.preventDefault(); $('new-chat').click(); message.focus(); }
  });
  message.addEventListener('input', () => { message.style.height = 'auto'; message.style.height = `${message.scrollHeight}px`; });
  message.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('composer').requestSubmit(); } });
}

/** A chat's first name, from what they typed. The AI tool offers a better one after its first reply. */
export function nameFrom(text) {
  let t = text.replace(/@\S+( (at|from) \d+:\d+( to \d+:\d+)?| (rows|lines?) \d+( to \d+)?(: ?"[^"]*")?)?/g, ' ').replace(/\s+/g, ' ').trim();
  const filler = /^(hi|hey|hello|ok|okay|so|um|please|can you|could you|would you|will you|i want to|i want you to|i need to|i need you to|i'd like to|i’d like to|let's|let’s)\b[\s,.!:-]*/i;
  while (filler.test(t) && t.replace(filler, '')) t = t.replace(filler, '');
  t = (t.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t).replace(/[.!,;:]+$/, '');
  if (t.length > 48) {
    const clause = t.slice(0, 49).match(/^(.{16,}?)(,| (?:and|but|so|because|when|then|if|which) )/)?.[1];
    if (clause) t = clause;
    else t = t.slice(0, 48).replace(/\s+\S*$/, '').replace(/(\s+(a|an|the|and|or|of|to|in|on|at|for|with|from|my|your|is|are|did|do|i|it|that))+$/i, '') + '…';
  }
  return t ? t[0].toUpperCase() + t.slice(1) : 'New question';
}

/** Opening the app again lands on the chat they were in. Call this when a chat opens, when a new one gets its id, and with nothing for New chat. */
export const remember = (id) => (id ? localStorage.setItem('chat', id) : localStorage.removeItem('chat'));
/** Once the list has loaded, open this one. Nothing back means New chat. */
export const lastChat = (ids) => ids.find((id) => id === localStorage.getItem('chat'));

// Wants to ..., is ..., has ..., then one thing and several. No word for several means it isn't counted.
const STEPS = {
  read: ['read', 'Reading', 'Read', 'a file', 'files'],
  edit: ['change', 'Changing', 'Changed', 'a file', 'files'],
  write: ['write', 'Writing', 'Wrote', 'a file', 'files'],
  bash: ['run', 'Running', 'Ran', 'a command', 'commands'],
  search: ['look through', 'Looking through', 'Looked through', 'the files'],
  web: ['look', 'Looking', 'Looked', 'online'],
  todo: ['update', 'Updating', 'Updated', 'its to-do list'],
  subagent: ['ask', 'Asking', 'Asked', 'a helper', 'helpers'],
  skill: ['use', 'Using', 'Used', 'a skill', 'skills'],
  mcp: ['use', 'Using', 'Used', 'a connected app', 'connected apps'],
  other: ['do', 'Doing', 'Did', 'a step', 'steps'],
};
const TOOLS = { Skill: 'skill', WebSearch: 'web', WebFetch: 'web', TodoWrite: 'todo', Task: 'subagent', Agent: 'subagent', Glob: 'search', Grep: 'search', MultiEdit: 'edit', NotebookEdit: 'edit' };
const connected = (s) => s.toolName?.match(/^(?:mcp__)?(.+?)(?:__|[./:])/)?.[1];
const stepKind = (s) => TOOLS[s.toolName] ?? (s.kind === 'mcp' && !connected(s) ? 'other' : STEPS[s.kind] ? s.kind : 'other');
// What it's about. Two edits to one file are one file.
const about = (s, kind) => (['read', 'edit', 'write', 'skill'].includes(kind) ? s.commandOrPath : kind === 'mcp' ? connected(s) : s.id ?? s);
const stepState = (s, waiting) => {
  if (s.ask?.status === 'pending' || s.status === 'pending') return 'waiting';
  if (s.ask?.decision === 'deny') return 'refused';
  if (s.ask?.status === 'expired' || s.status === 'expired') return 'dropped';
  if (s.status === 'error') return 'failed';
  return s.status === 'running' ? (waiting && !s.ask ? 'waiting' : 'running') : 'done';
};

/**
 * One line for one step, or for several in a row that sameStep() says belong together.
 * steps: "tool" events from spec/contracts/events.schema.json. commandOrPath is the file, the command, or the skill's name.
 *        ask is the "approval" event for that step, when there was one.
 * waiting: true while any card in the chat needs an answer. The steps queued behind that card haven't started either.
 */
export function stepWords(steps, { waiting = false } = {}) {
  const list = [steps].flat(), s = list[0];
  if (s.type === 'thinking') {
    const n = Math.max(1, Math.round((s.durationMs ?? 0) / 1000));
    return s.streaming ? { icon: 'spin', what: 'Thinking', more: '' } : { icon: 'check', what: s.durationMs ? `Thought for ${n} second${n === 1 ? '' : 's'}` : 'Thought about it', more: '' };
  }
  const kind = stepKind(s), state = stepState(s, waiting), [want, doing, did, one, many] = STEPS[kind];
  const names = [...new Set(list.map((x) => about(x, kind)))], name = typeof names[0] === 'string' && names[0];
  let what = many && names.length > 1 ? `${names.length} ${many}` : one;
  if (names.length === 1 && name) {
    if (['read', 'edit', 'write'].includes(kind)) what = name.split('/').pop();
    if (kind === 'skill') what = `the ${name.split(':').pop()} skill`;
    if (kind === 'mcp') what = name[0].toUpperCase() + name.slice(1).replace(/[-_]+/g, ' ');
  }
  return {
    waiting: { icon: 'shield', what: `Wants to ${want} ${what}`, more: '' },
    running: { icon: 'spin', what: `${doing} ${what}`, more: '' },
    refused: { icon: 'x', what: `Didn’t ${want} ${what}`, more: 'you said no' },
    dropped: { icon: 'x', what: `Didn’t ${want} ${what}`, more: 'you hadn’t answered' },
    failed: { icon: 'x', what: `Tried to ${want} ${what}`, more: 'it didn’t work' },
    done: { icon: 'check', what: `${did} ${what}`, more: s.ask?.decision ? 'you allowed it' : '' },
  }[state];
}

/** Do two steps in a row share a line? Only when they're the same kind and ended the same way. */
export const sameStep = (a, b, { waiting = false } = {}) =>
  a.type !== 'thinking' && b.type !== 'thinking' && stepKind(a) === stepKind(b) && stepState(a, waiting) === stepState(b, waiting) && !a.ask?.decision === !b.ask?.decision;

/** The line itself, from t-step. Put the exact input and output in its .exact. */
export function stepLine(steps, options) {
  const line = part('t-step').firstElementChild, q = (s) => line.querySelector(s), { icon, what, more } = stepWords(steps, options);
  q('.what').textContent = what; q('.more').textContent = more;
  line.classList.toggle('thinking', [steps].flat()[0].type === 'thinking');
  if (icon === 'spin') { const spin = document.createElement('span'); spin.className = 'spin'; q('svg').replaceWith(spin); } else q('use').setAttribute('href', `#i-${icon}`);
  return line;
}

const RISKS = [
  [/(^|[\s;&|(`])(rm|rmdir|unlink|shred|trash)\s|-delete\b|git\s+(clean|reset\s+--hard|checkout\s+--|restore|branch\s+-D|stash\s+(drop|clear))|drop\s+(table|database)|rmtree|os\.(remove|unlink)|\.(unlink|rm)(Sync)?\(/i, 'It can delete files.'],
  [/(^|[\s;&|(`])(sudo|doas|su)\s|administrator privileges/i, 'It asks for control of your whole computer.'],
  [/(^|[\s;&|(`])(curl|wget|ssh|scp|sftp|rsync|ftp|nc|gh|mail|sendmail)\s|git\s+(push|pull|fetch|clone)|https?:\/\/|\bpublish\b|\bdeploy\b/i, 'It can send or fetch things online.'],
  [/(^|[\s;&|(`])(npx|bunx|uvx)\s|(npm|pnpm|yarn|bun|pip3?|brew|cargo|go|gem|apt|apt-get|dnf|port)\s+(i|install|add|ci|get|upgrade|update)\b/i, 'It can install software.'],
  [/(^|[\s;&|(`])(mv|cp|tee|dd|truncate|ln)\s|(^|[^0-9&>-])>(?![>&])\s*(?!\/dev\/null)[^\s>]|sed\s+(-\w+\s+)*-i|perl\s+-\w*i/i, 'It can move or replace files.'],
  [/(^|[\s;&|(`])(ffmpeg|magick|convert|mktemp|mkdir|touch|zip|unzip|tar)\s|\$\(mktemp/i, 'It can make new files.'],
  [/(^|[\s;&|(`])(kill|pkill|killall|launchctl|systemctl|crontab|chmod|chown|shutdown|reboot)\s|defaults\s+(write|delete)/i, 'It can stop programs or change settings.'],
  [/base64\s+(-d|-D|--decode)|\beval\b|\|\s*(ba|z|da)?sh\b|(python3?|node|ruby|perl|osascript)\s+(-\w+\s+)*-(c|e)\b|<<|\n.*\n.*\n/i, 'It’s a small program, so its steps are hard to see at a glance.'],
];
const outside = (path, folder) => !(folder && (path === folder || path.startsWith(`${folder}/`)) && !path.includes('..'));

/** What a command could do, in plain words. These add warnings. An empty list never means it's safe. */
export function warnings(command, folder = '') {
  const found = RISKS.filter(([test]) => test.test(command)).map(([, says]) => says);
  const paths = command.match(/(?<=^|[\s"'=(:<>])(~|\$HOME|\.\.|\/)[^\s"';|&)<>]*/g) ?? [];
  if (paths.some((p) => !/^\/(dev\/null|usr\/bin|bin|usr\/local\/bin|opt\/homebrew\/bin)\b/.test(p) && outside(p, folder))) found.push('It reaches outside this folder.');
  return found;
}

/** The card's words: a question, the warnings, the exact thing asked for, and whether it can be allowed for the whole chat. */
export function cardWords(ask, toolName = 'Claude') {
  const command = ask.command != null, far = ask.path && outside(ask.path, ask.folder);
  const risks = command ? warnings(ask.command, ask.folder) : far ? ['It’s outside this folder.'] : [];
  return {
    title: command ? `Let ${toolName} run a command in ${ask.folderName}?` : ask.does ? `Let ${toolName} ${ask.does}?` : ask.read ? `Let ${toolName} read ${ask.read}?` : `${ask.isNew ? 'Make a new file,' : 'Change'} ${ask.file}?`,
    risks,
    exact: ask.command ?? ask.exact ?? (far ? ask.path : ''),
    // Something risky is never allowed for the rest of the chat in one press. Reading more files from one folder is.
    session: ask.read ? 'Allow reading that folder in this chat' : risks.length || ask.does ? '' : 'Allow this for the whole chat',
  };
}

/**
 * The permission card. Plain words first. The exact command is one press away, always.
 * ask is one of:
 *   { command }                  run something
 *   { read }                     read a file, by name
 *   { file, isNew, was, now }    change a file
 *   { does, exact }              anything else. does finishes "Let Claude ...", like "open a web page"
 * plus folder, folderName, path (the full path of a file it reads or changes) and why (the AI tool's own reason).
 */
export function permissionCard(ask, answer, toolName = 'Claude') {
  const card = part('t-card').firstElementChild, q = (s) => card.querySelector(s), command = ask.command != null;
  const { title, risks, exact, session } = cardWords(ask, toolName);
  q('h3').textContent = title;
  q('.why').textContent = ask.why ? `${toolName} says: ${ask.why}` : command ? `${toolName} didn’t say why. It’s fine to say no and ask.` : '';
  q('.why').hidden = !q('.why').textContent;
  if (risks.length) { q('.warn').hidden = false; q('.warn span').textContent = risks.join(' '); }
  q('details').hidden = !exact; q('.exact').textContent = exact;
  if (!command) q('summary').textContent = 'Show exactly what it asked for';
  if (ask.file) { q('.change').hidden = false; q('.was').textContent = ask.was ?? ''; q('.was').hidden = !ask.was; q('.now').textContent = ask.now ?? ''; }
  q('[data-answer=allow_session]').hidden = !session; q('[data-answer=allow_session]').textContent = session;
  card.onclick = (e) => { const a = e.target.closest('[data-answer]')?.dataset.answer; if (a) answer(a); };
  card.onkeydown = (e) => { const a = { y: 'allow_once', n: 'deny', a: 'allow_session' }[e.key.toLowerCase()]; if (a && !e.metaKey && !e.ctrlKey && !q(`[data-answer=${a}]`).hidden) answer(a); };
  return card;
}

/** One press plays. root holds a video or audio, .play, .at, .of and the slider. */
export function player(root, moved = () => {}) {
  const m = root.querySelector('video, audio'), q = (s) => root.querySelector(s), slide = q('input[type=range]');
  const show = () => {
    q('.at').textContent = clock(m.currentTime); q('.of').textContent = clock(m.duration);
    if (slide) { slide.value = (m.currentTime / m.duration || 0) * 1000; slide.style.setProperty('--at', `${slide.value / 10}%`); }
    q('.play use').setAttribute('href', m.paused ? '#i-play' : '#i-pause'); q('.play').setAttribute('aria-label', m.paused ? 'Play' : 'Pause');
    moved(m.currentTime);
  };
  for (const e of ['timeupdate', 'loadedmetadata', 'durationchange', 'play', 'pause', 'seeked', 'emptied']) m.addEventListener(e, show);
  q('.play').onclick = () => (m.paused ? m.play().catch((e) => { if (e.name !== 'AbortError') root.dispatchEvent(new CustomEvent('cannot-play', { bubbles: true })); }) : m.pause());
  if (slide) slide.oninput = () => { if (m.duration) m.currentTime = (slide.value / 1000) * m.duration; };
  return { media: m, load(src, still) { m.pause(); m.poster = still ?? ''; m.src = src; m.load(); show(); } };
}

/** The waveform. peaks are 0 to 1, about 90 of them. The rest are parts of the track, 0 to 1. */
export function wave(el, peaks, { at = 0, from, to, pins = [] } = {}) {
  const step = 100 / peaks.length;
  el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${peaks.map((p, n) => { const h = Math.max(2, p * 78); return `<rect class="${n / peaks.length < at ? 'past' : ''}" x="${n * step + step * 0.2}" y="${54 - h / 2}" width="${step * 0.6}" height="${h}"/>`; }).join('')}</svg>`;
  if (to > from) el.insertAdjacentHTML('beforeend', `<div class="loop" style="left:${from * 100}%;width:${(to - from) * 100}%"></div>`);
  for (const p of pins) el.insertAdjacentHTML('beforeend', `<div class="pin" style="left:${p * 100}%"></div>`);
}
