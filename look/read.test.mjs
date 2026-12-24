// node --test look/read.test.mjs
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { addUp, byDue, countWords, dayWords, isAmount, missed, readDate, readNumber, readPerson, readTable, skipped } from './read.js';

const today = new Date(2026, 11, 24), crafts = new URL('../acceptance/fixtures/crafts/', import.meta.url);
const iso = (d) => d && `${d.date.getFullYear()}-${d.date.getMonth() + 1}-${d.date.getDate()}`;

test('dates are read the way people write them, and never guessed', () => {
  for (const [words, want] of [['2026-12-10', '2026-12-10'], ['tues 29 dec', '2026-12-29'], ['20 oct??', '2026-10-20'], ['Jan 7th', '2027-1-7'], ['7 January 2025', '2025-1-7'], ['3rd of March', '2027-3-3'], ['Sept 2', '2026-9-2']]) assert.equal(iso(readDate(words, today)), want, words);
  for (const words of ['3/12', '31 feb', 'before the summer', 'Tuesday', '12 marks out of 20', '']) assert.equal(readDate(words, today), undefined, words);
  assert.deepEqual([readDate('20 oct?? too long', today).words, readDate('20 oct?? too long', today).sure], ['20 oct??', false]);
  assert.equal(readDate('around 3 nov', today).words, 'around 3 nov');
  assert.deepEqual([[2026, 11, 24], [2026, 11, 25], [2026, 11, 29], [2027, 0, 6], [2026, 8, 3], [2025, 9, 20]].map(([y, m, d]) => dayWords(new Date(y, m, d, 12), today)), ['Today', 'Tomorrow', 'Tue', '6 Jan', '3 Sep', '20 Oct 2025']);
});

const row = (file, text) => { const p = readPerson(file, text, today); return [p.person, p.name, p.line, p.due, p.open]; };
test('a person with a date nobody can read is still there, in their own words', () => {
  assert.deepEqual(row('mo.txt', 'mo - deliveries\nlast spoke 20 oct?? too long\nasked twice about the van'), [true, 'Mo', 'deliveries, last talked 20 oct??', 'not set', '']);
  assert.deepEqual(row('Theo Brandt.md', 'last: before the summer\nnext: when the shop is quiet again, after everyone is back'), [true, 'Theo Brandt', 'last talked before the summer', 'when the shop is quiet again,…', '']);
  assert.deepEqual(row('ivy.md', '# Ivy Hart\nrole: Florist\nlast: 3/12\n'), [true, 'Ivy Hart', 'Florist, last talked 3/12', 'not set', '']);
  assert.deepEqual(row('ivy.md', '# Ivy Hart\nrole:\nlast:\nnext: 2026-12-29\n'), [true, 'Ivy Hart', 'last talked date unclear', 'Tue', '']);
  assert.deepEqual(row('ivy.md', '**Role:** Florist\n**Last:** 9 dec\n**Next chat:** 7 jan'), [true, 'Ivy', 'Florist, last talked 9 Dec', '7 Jan', '']);
  assert.deepEqual(row('ivy.md', '# Ivy Hart\nlast:\n'), [true, 'Ivy Hart', 'last talked date unclear', 'not set', '']);
});
test('a diary kind of note works too', () => {
  assert.deepEqual(row('bea lund.txt', 'bea lund - weekends\n\n12 nov\nasked if she could run the fair\n\n3 dec\ni said id send her the list - NOT DONE\nnext chat tues 29 dec'), [true, 'Bea Lund', 'weekends, last talked 3 Dec', 'Tue', '1 open']);
  assert.deepEqual(row('kit moss.md', '## 2026-12-17\nShe wants fewer calls\n- [x] Move the call\n'), [true, 'Kit Moss', 'last talked 17 Dec', 'not set', 'Nothing open']);
  assert.equal(readPerson('a b.md', 'next: 2026-12-01', today).due, 'was 1 Dec');
});
test('a note that is not clearly about a person says so', () => {
  for (const [file, text] of [['rota ideas.md', 'try two on saturdays\n28 dec bea off, she said'], ['team meeting.md', 'next meeting: 7 jan'], ['Robin Vale.md', 'good with customers'], ['week 51.md', 'last: 3 dec'], ['empty.md', '']]) assert.equal(readPerson(file, text, today).person, false, file);
  assert.equal(readPerson('team lead.md', '# Jo Park\nrole: Team lead', today).person, true);
  assert.equal(readPerson('last week.md', 'last week it rained', today).person, false);
});
test('the notes in the fixtures come out in the right order, and every one is accounted for', () => {
  const read = (dir) => readdirSync(new URL(dir, crafts)).map((f) => readPerson(f, readFileSync(new URL(dir + f, crafts), 'utf8'), today));
  assert.deepEqual(read('people/').sort(byDue).map((p) => p.name), ['Robin Vale', 'Ash Lin', 'Sam Okoro']);
  const messy = read('people-messy/');
  assert.deepEqual(messy.filter((p) => p.person).sort(byDue).map((p) => `${p.name}: ${p.line}, ${p.due}`), ['Bea Lund: weekends, last talked 3 Dec, 7 Jan', 'Theo Brandt: last talked before the summer, not set', 'Mo: deliveries, last talked 20 oct??, not set']);
  assert.deepEqual(messy.filter((p) => !p.person).map((p) => p.file), ['shelf ideas.md']);
});

test('money is read however it was typed, and anything else is not a number', () => {
  for (const [cell, want] of [['1182.5', 1182.5], ['£1,200.50', 1200.5], ['(40.00)', -40], ['-£40', -40], ['£-40', -40], ['40.00-', -40], ['−3', -3], ['$ 12', 12], ['120 EUR', 120], ['USD 1,000', 1000], ['.5', 0.5], ['CA$5', 5]]) assert.equal(readNumber(cell)?.value, want, cell);
  for (const [cell, want] of [['1.234,50', 1234.5], ['12,5', 12.5], ['1 234,50 €', 1234.5]]) assert.equal(readNumber(cell, true)?.value, want, cell);
  for (const cell of ['', 'n/a', '-', '12%', '=1+1', '1,23', '12 30', '007', '40 CR', '2026-12-01', '1.2.3', 'about 40', '10-20', '1e5']) assert.equal(readNumber(cell), undefined, cell);
});
const table = (file) => readTable(readFileSync(new URL(file, crafts), 'utf8'));
test('the tidy export adds up', () => {
  const t = table('orders.csv'), sum = addUp(t, 3);
  assert.deepEqual([t.rows.length, sum.total, sum.counted, sum.blank.length, sum.unread.length, countWords(sum)], [8, 1182.5, 7, 1, 0, '7 rows counted, 1 skipped']);
  assert.deepEqual([t.rows[0].cells[1], t.rows[2].cells[4]], ['Vale, Robin', '=1+1']);
  assert.deepEqual(t.head.map((_, n) => isAmount(t, n)), [false, false, false, true, false]);
});
test('the messy export adds up too, and says what it left out', () => {
  const t = table('orders-messy.csv'), sum = addUp(t, 3);
  assert.deepEqual(t.head, ['Order', 'Customer', 'Date', 'Amount']);
  assert.deepEqual(t.above.map((a) => a.words), ['Orders export', 'Made 1 December 2026']);
  assert.deepEqual([sum.total, sum.counted, sum.blank.length, sum.unread.length, sum.left.length], [1420.5, 4, 1, 1, 2]);
  assert.ok(t.rows.every((r) => r.cells.length === 4) && t.rows[4].cells[3] === '2026-11-20, 95.00');
  assert.equal(sum.counted + sum.blank.length + sum.unread.length + sum.left.length, t.rows.length);
  assert.deepEqual(skipped(sum).map(({ words, why }) => ({ words, why })), [
    { words: 'Row 8, “to confirm”', why: 'Not a number' },
    { words: 'Row 9, 5 cells where the others have 4', why: '1005, Vale, Robin, 2026-11-20, 95.00' },
    { words: 'Row 12, the file’s own total', why: 'Total, 1,515.50' },
    { words: 'Row 10, blank', why: '' },
  ]);
});
test('the total says which rows it missed, next to it', () => {
  const t = table('orders-two-currencies.csv'), sum = addUp(t, 5);
  assert.deepEqual([t.rows.length, sum.total, sum.why, countWords(sum)], [10, undefined, 'It mixes £ and €', '6 rows counted, 4 skipped']);
  assert.equal(missed(sum), 'Not counted: row 11, “to confirm”, and row 12, “2026-11-24, Reed, Marsh & Sons, Sourdough loaf, 10, £3.20, £32.00”');
  assert.equal(missed(addUp(readTable('a,b\nx,1\ny,two\nz,3'), 1)), 'Not in this total: row 3, “two”');
  assert.equal(missed(addUp(readTable('a,b\nx,1\ny,\nTotal,1'), 1)), '');
  assert.match(missed(addUp(readTable('a,b\nx,1\ny,p\nz,q\nw,r\nv,4\nu,5\nt,6'), 1)), /^Not in this total: row 3, “p”, and row 4, “q”, and 1 more$/);
});
test('an Excel file with a CSV name says so, and how to fix it', () => {
  const t = table('really-excel.csv');
  assert.equal(t.rows.length, 0); assert.match(t.problem, /This is an Excel file.*\.xlsx and open it.*Save As, CSV/);
  const old = Buffer.from('d0cf11e0a1b11ae1000000', 'hex');
  for (const how of ['utf8', 'latin1']) assert.match(readTable(old.toString(how)).problem, /\.xls and open it/);
  assert.match(readTable('a\0b').problem, /isn’t plain text/);
});
test('other shapes of file', () => {
  const euro = readTable('Datum;Betrag\n01.12.;1.234\n02.12.;1.000,50\n');
  assert.equal(addUp(euro, 1).total, 2234.5);
  assert.equal(addUp(readTable('a;b\nx;1.234\ny;2.000'), 1).total, 3234);
  const mixed = addUp(readTable('a,b\nx,£10\ny,$10'), 1);
  assert.deepEqual([mixed.total, mixed.why], [undefined, 'It mixes £ and $']);
  assert.equal(addUp(readTable('Who,Cost\nTotal Tools,5\nMo,7\nTotal,12'), 1).total, 12);
  const plain = readTable('x,10\ny,20');
  assert.deepEqual([plain.head, plain.rows.length, addUp(plain, 1).total], [['Column 1', 'Column 2'], 2, 30]);
  assert.deepEqual(readTable('Item,2025,2026\nTea,10,20').head, ['Item', '2025', '2026']);
  const open = readTable('a,b\n"x,1\ny,2\nz,3');
  assert.ok(open.problem && open.rows.length === 3);
  assert.equal(addUp(readTable('a,b\nx,0.1\ny,0.2'), 1).total, 0.3);
  assert.deepEqual(readTable(''), { head: [], rows: [], above: [], sep: ',', problem: '' });
});
