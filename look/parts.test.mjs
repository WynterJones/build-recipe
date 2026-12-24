// node --test look/parts.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardWords, nameFrom, warnings } from './parts.js';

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
