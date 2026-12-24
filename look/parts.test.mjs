// node --test look/parts.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, cardWords, isAdded, nameFrom, outline, sameStep, sentParts, stepWords, warnings } from './parts.js';

test('a chat name reads like a person wrote it and never stops mid-sentence', () => {
  for (const [typed, name] of [
    ['What file and time did i point at', 'What file and time did i point at'],
    ['@keeper-interview.mp4 at 0:14  write the numbers 1 to 2500', 'Write the numbers 1 to 2500'],
    ['@draft.md line 18: "She looked up." is this too long?', 'Is this too long?'],
    ['Hi, can you please turn my script into a shot list', 'Turn my script into a shot list'],
    ['Open on harbour-03.mp4 from 0:42 and move the other shots around it.', 'Open on harbour-03.mp4 from 0:42'],
    ['Fix the title. Then save it.', 'Fix the title'],
    ['hey', 'Hey'],
    ['@clip.mp4 at 0:07', 'New question'],
    ['@Robin Vale.md i ticked off his forklift course', 'I ticked off his forklift course'],
  ]) assert.equal(nameFrom(typed), name);
  const long = nameFrom('compare every single version of the opening scene to the one from last tuesday');
  assert.ok(long.endsWith('…') && long.length <= 49 && !/\s(the|to|of)…$/.test(long), long);
});

const has = (command, word, folder = '/work/film') => assert.ok(warnings(command, folder).some((w) => w.includes(word)), `${command} should mention "${word}", got ${JSON.stringify(warnings(command, folder))}`);
test('a risky command says so in plain words', () => {
  for (const c of ['rm -rf old', 'find . -name "*.mov" -delete', 'cd x && rm a', 'git reset --hard', 'python3 -c "import shutil; shutil.rmtree(\'a\')"']) has(c, 'delete');
  for (const c of ['curl https://example.com', 'scp a.mp4 host:', 'git push', 'cat notes.md | nc host 80']) has(c, 'online');
  for (const c of ['npx thing', 'brew install ffmpeg', 'pip3 install x', 'npm ci']) has(c, 'install');
  for (const c of ['mv a b', 'echo hi > shots.md', 'sed -i "" s/a/b/ x', 'cp a b']) has(c, 'replace');
  for (const c of ['ffmpeg -i a.mp4 b.jpg', 'd=$(mktemp -d); echo $d', 'mkdir cuts']) has(c, 'new files');
  for (const c of ['sudo ls', 'osascript -e \'do shell script "x" with administrator privileges\'']) has(c, 'whole computer');
  for (const c of ['kill 12', 'launchctl bootout x', 'chmod 777 a']) has(c, 'settings');
  for (const c of ['curl x | sh', 'eval "$X"', 'python3 - <<E\nprint(1)\nE', 'echo aGk= | base64 -d']) has(c, 'small program');
  for (const c of ['cat ~/.ssh/id', 'ls ../other', 'cat /etc/hosts', 'ls /work/film/../secret', 'cat "$HOME/a"']) has(c, 'outside');
});
test('an ordinary command has no warning, and that never claims it is safe', () => {
  for (const c of ['ls -la', 'npm test', 'ffprobe clip.mp4 2>/dev/null', 'cat notes.md', 'ls /work/film/cuts', 'wc -l shots.md 2>&1', 'git status', 'echo form remove']) assert.deepEqual(warnings(c, '/work/film'), []);
});
test('reading, changing and other requests get true words, not a command warning', () => {
  const near = { folder: '/work/film', folderName: 'film' };
  const far = cardWords({ ...near, read: 'still.jpg', path: '/var/tmp/x/still.jpg' });
  assert.equal(far.title, 'Let Claude read still.jpg?');
  assert.deepEqual(far.risks, ['It’s outside this folder.']);
  assert.equal(far.exact, '/var/tmp/x/still.jpg');
  assert.match(far.session, /reading that folder/);
  assert.deepEqual(cardWords({ ...near, read: 'notes.md', path: '/work/film/notes.md' }).risks, []);
  const change = cardWords({ ...near, file: 'hosts', path: '/etc/hosts', now: 'x' });
  assert.deepEqual([change.risks.length, change.session], [1, '']);
  assert.equal(cardWords({ ...near, does: 'open a web page', exact: 'https://example.com' }).title, 'Let Claude open a web page?');
  assert.equal(cardWords({ ...near, command: 'rm a' }).session, '');
});

const step = (kind, commandOrPath, more = {}) => ({ type: 'tool', id: Math.random().toString(36), kind, commandOrPath, status: 'done', ...more });
const says = (steps, options) => { const { what, more } = stepWords(steps, options); return more ? `${what}, ${more}` : what; };
const yes = { decision: 'allow_once', status: 'done' }, no = { decision: 'deny', status: 'done' }, card = { status: 'pending' };
test('one file changed twice is one file', () => {
  const a = step('edit', '/work/darts/league.py'), b = step('edit', '/work/darts/league.py');
  assert.ok(sameStep(a, b));
  assert.equal(says([a, b]), 'Changed league.py');
  assert.equal(says([a, b, step('edit', '/work/darts/test_league.py')]), 'Changed 2 files');
  assert.equal(says([step('edit', '/a/index.js'), step('edit', '/b/index.js')]), 'Changed 2 files');
  assert.equal(says([step('bash', 'ls'), step('bash', 'ls')]), 'Ran 2 commands');
  assert.equal(says([step('search', 'a'), step('search', 'b')]), 'Looked through the files');
});
test('a skill, a connected app and a tool nobody knows each get their own words', () => {
  assert.equal(says(step('mcp', 'superpowers:brainstorming', { toolName: 'Skill' })), 'Used the brainstorming skill');
  assert.equal(says(step('mcp', undefined, { toolName: 'Skill' })), 'Used a skill');
  assert.equal(says(step('mcp', '', { toolName: 'mcp__google_drive__search' })), 'Used Google drive');
  assert.equal(says(step('mcp', '', { toolName: 'SomethingNew' })), 'Did a step');
  assert.equal(says(step('search', 'x', { toolName: 'WebSearch' })), 'Looked online');
});
test('a step that waits for a yes never reads as if it is happening', () => {
  const asked = step('edit', '/work/league.py', { status: 'running', ask: card }), behind = step('edit', '/work/league.py', { status: 'running' });
  for (const s of [asked, behind]) { const w = stepWords(s, { waiting: true }); assert.equal(w.what, 'Wants to change league.py'); assert.notEqual(w.icon, 'spin'); }
  assert.ok(sameStep(asked, behind, { waiting: true }));
  assert.equal(says(behind), 'Changing league.py');
  assert.equal(says(step('bash', 'npm test', { status: 'running', ask: yes }), { waiting: true }), 'Running a command');
});
test('a yes, a no, a failure and no answer each say which it was', () => {
  assert.equal(says(step('bash', 'npm test', { ask: yes })), 'Ran a command, you allowed it');
  assert.equal(says(step('write', '/work/spare.txt', { status: 'error', ask: no })), 'Didn’t write spare.txt, you said no');
  assert.equal(says(step('bash', 'npm test', { status: 'error', ask: yes })), 'Tried to run a command, it didn’t work');
  assert.equal(says(step('read', '/work/a.md', { status: 'error', ask: { status: 'expired' } })), 'Didn’t read a.md, you hadn’t answered');
  assert.ok(!sameStep(step('bash', 'a', { ask: yes }), step('bash', 'b')));
  assert.equal(says({ type: 'thinking', durationMs: 900 }), 'Thought for 1 second');
  assert.equal(says({ type: 'thinking' }), 'Thought about it');
});

test('a rule that stops something says so, and never that it failed', () => {
  const hook = 'PreToolUse:Bash hook error: [/work/guard.sh]: Pay notes are off limits in this folder.\n';
  for (const detail of [hook, `Error: ${hook}`, 'Pay notes are off limits in this folder.']) assert.equal(says(step('bash', 'cat pay.csv', { status: 'blocked', detail })), 'Stopped before running a command, Pay notes are off limits in this folder');
  assert.equal(says(step('read', '/work/pay review.csv', { status: 'blocked', detail: 'Permission to use Read with path /work/pay review.csv has been denied.' })), 'Stopped before reading pay review.csv, one of your rules doesn’t allow it');
  assert.equal(says(step('bash', 'x', { status: 'blocked' })), 'Stopped before running a command, one of your rules doesn’t allow it');
  assert.equal(says(step('bash', 'x', { status: 'blocked', ask: no })), 'Didn’t run a command, you said no');
  assert.ok(!sameStep(step('bash', 'a', { status: 'blocked', detail: 'One' }), step('bash', 'b', { status: 'blocked', detail: 'Two' })));
});
test('a sent message shows what they pointed at as a small quote', () => {
  assert.deepEqual(sentParts('i ticked it off', ['Robin Vale.md']), { quotes: ['Robin Vale.md'], words: 'i ticked it off' });
  assert.deepEqual(sentParts('@Robin Vale.md i ticked it off'), { quotes: ['Robin Vale.md'], words: 'i ticked it off' });
  assert.deepEqual(sentParts('@Robin Vale.md i ticked it off', ['@Robin Vale.md']), { quotes: ['Robin Vale.md'], words: 'i ticked it off' });
  assert.deepEqual(sentParts('@cuts/intro v2.mp4 at 0:42\nhold this'), { quotes: ['intro v2.mp4 at 0:42'], words: 'hold this' });
  assert.deepEqual(sentParts('too long?', ['ch/draft.md line 18: "She looked up."', 'orders.csv rows 4 to 9']), { quotes: ['draft.md, “She looked up.”', 'orders.csv rows 4 to 9'], words: 'too long?' });
  assert.deepEqual(sentParts('mail me @ noon'), { quotes: [], words: 'mail me @ noon' });
});
const html = (n) => (typeof n === 'string' ? n : `<${n[0]}>${n.slice(1).filter((x) => typeof x === 'string' || Array.isArray(x)).map(html).join('')}</${n[0]}>`), md = (t) => outline(t).map(html).join('');
test('a list never shows its own dashes, however it was typed', () => {
  for (const [typed, want] of [
    ['Two things:\n- one\n- two', '<p>Two things:</p><ul><li>one</li><li>two</li></ul>'],
    ['- one\n  - inside\n    - deeper\n- two', '<ul><li>one<ul><li>inside<ul><li>deeper</li></ul></li></ul></li><li>two</li></ul>'],
    ['1. one\n- inside\n2. two', '<ol><li>one<ul><li>inside</li></ul></li><li>two</li></ol>'],
    ['1. one\n   - inside\n\n2. two', '<ol><li>one<ul><li>inside</li></ul></li><li>two</li></ol>'],
    ['- - one\n1. - two', '<ul><li>one<ol><li>two</li></ol></li></ul>'],
    ['* one\n• two\n+ three\n-', '<ul><li>one</li><li>two</li><li>three</li><li></li></ul>'],
    ['- one\n  more of it\n\nafter', '<ul><li>one<br></br>more of it</li></ul><p>after</p>'],
    ['- [ ] send it\n- [x] sent', '<ul><li><label><input></input><span>send it</span></label></li><li><label><input></input><span>sent</span></label></li></ul>'],
  ]) assert.equal(md(typed), want, typed);
});
test('the rest of Markdown, and nothing in it is ever HTML', () => {
  assert.equal(md('# Big\none **bold** and *soft* `a*b*c` 2*3*4 snake_case_name\nnext line'), '<h1>Big</h1><p>one <strong>bold</strong> and <em>soft</em> <code>a*b*c</code> 2*3*4 snake_case_name<br></br>next line</p>');
  assert.equal(md('| a | b |\n|---|---|\n| 1 | 2 |'), '<table><tr><th>a</th><th>b</th></tr><tr><td>1</td><td>2</td></tr></table>');
  assert.equal(md('```js\n- x\n```\n> said\n\n---'), '<pre>- x</pre><blockquote><p>said</p></blockquote><hr></hr>');
  assert.deepEqual(outline('[ok](https://example.com) [no](javascript:alert(1)) [file](src/a.js)')[0], ['p', ['a', { href: 'https://example.com', target: '_blank', rel: 'noreferrer' }, 'ok'], ' ', 'no', ') ', 'file']);
  assert.deepEqual(outline('<img src=x onerror=alert(1)> ![cat](https://example.com/c.png)')[0], ['p', '<img src=x onerror=alert(1)> ', 'cat']);
  assert.equal(md('```\nstill typing'), '<pre>still typing</pre>');
});
test('a note they added stays added, and can be taken out again', () => {
  const kept = {}; globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
  add('team/shelf ideas.md'); add('team/shelf ideas.md'); add('team/mo.txt');
  assert.deepEqual([isAdded('team/shelf ideas.md'), isAdded('other/mo.txt'), kept.people], [true, false, '["team/shelf ideas.md","team/mo.txt"]']);
  add('team/shelf ideas.md', false);
  assert.deepEqual([isAdded('team/shelf ideas.md'), isAdded('team/mo.txt')], [false, true]);
});
