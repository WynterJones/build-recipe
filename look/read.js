// Reads the messy files people really have. For the people and numbers panels. Copy it when they have one of those.
// The rule for all of it: never guess, and never drop anything quietly. What can't be read comes back in their own words.
// Plain functions, no page needed. read.test.mjs checks them.

/* ---------- Dates ---------- */
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?';
const DAY = '(\\d{1,2})(?:st|nd|rd|th)?';
const DATES = [
  [/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/, (m) => [+m[1], m[2] - 1, +m[3]]],
  [new RegExp(`\\b${DAY}(?: of)? ${MONTH}(?:,? (\\d{4})\\b)?`, 'i'), (m) => [+m[3] || 0, MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()), +m[1]]],
  [new RegExp(`\\b${MONTH} ${DAY}\\b(?:,? (\\d{4})\\b)?`, 'i'), (m) => [+m[3] || 0, MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()), +m[2]]],
];
const midday = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const daysTo = (date, today) => Math.round((date - midday(today)) / 864e5);

/**
 * The first date in some words. With no year it's the nearest one.
 * Nothing back means it can't be read. 3/12 is one of those, because it's March to some people and December to others.
 */
export function readDate(words, today = new Date()) {
  for (const [test, take] of DATES) {
    const found = words.match(test);
    if (!found) continue;
    const [y, m, d] = take(found), at = (year) => new Date(year, m, d, 12);
    const date = y ? at(y) : [-1, 0, 1].map((n) => at(today.getFullYear() + n)).sort((a, b) => Math.abs(daysTo(a, today)) - Math.abs(daysTo(b, today)))[0];
    if (date.getMonth() !== m || date.getDate() !== d) return;   // 31 February
    const before = words.slice(0, found.index).match(/(~|\b(around|about|maybe|probably|roughly) )$/i)?.[0] ?? '', after = words.slice(found.index + found[0].length).match(/^\s*\?+|^ ?ish\b/)?.[0] ?? '';
    return { date, sure: !before && !after, words: before + found[0] + after };
  }
}

/** Today, Tomorrow, Thu, 6 Jan. A year only when it would be unclear without one. */
export function dayWords(date, today = new Date()) {
  const days = daysTo(date, today);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1 && days < 7) return date.toLocaleDateString('en-GB', { weekday: 'short' });
  return `${date.getDate()} ${date.toLocaleDateString('en-GB', { month: 'short' }).slice(0, 3)}${Math.abs(days) > 180 ? ` ${date.getFullYear()}` : ''}`;
}

/* ---------- A note about a person ---------- */
const TALK = '(?:spoke|spoken|talked|talk|met|meet|saw|seen|chat|chatted|call|called|catch[- ]?up|caught up|1[: -]?(?:to[ -])?1|one[ -]to[ -]one|meeting|contact|review)';
const after = (word) => new RegExp(`^[ \\t>*_#+-]*${word}(?:[ \\t*_]*:| +(?:time +)?(?:we +)?${TALK}\\b)(?: +(?:was|is|on|to|with|them|him|her)\\b)*[ \\t:*_–-]*(.*)$`, 'im');
const LAST = after('(?:last|previous)'), NEXT = after('next'), ROLE = /^[ \t>*_#+-]*(?:role|job|title)[*_ ]*:[ \t*_]*(\S.*)$/im;
const DATED = /^[ \t#>*_+-]*(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+)?(?=\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i;
// Words a file about a thing has in its name, and a person's name doesn't.
const THING = /\d|\b(agenda|budget|checklist|contacts?|copy|costs?|draft|goals?|handover|holidays?|ideas?|index|invoices?|list|log|meetings?|minutes|notes?|orders?|plan(s|ning)?|policy|project|questions|readme|report|reviews?|rota|rules|schedule|shifts?|stock|summary|tasks?|team|template|to-?do|training|untitled|week(ly)?)\b/i;

const when = (found, today) => {
  const words = found?.[1].replace(/[*_]+$/, '').trim();
  if (!words) return found ? { words: '' } : undefined;
  return readDate(words, today) ?? { words: words.length > 32 ? `${words.slice(0, 32).replace(/\s+\S*$/, '')}…` : words };
};
const say = (w, today) => (w.date && w.sure ? dayWords(w.date, today) : w.words || 'date unclear');

/**
 * One person's row, from any kind of note.
 * person is false when nothing in the note says it's about a person. Leave it out of the list, and name it in leftOut() with a way to add it.
 * line, due and open are ready to show. A date it can't read is there in their own words.
 */
export function readPerson(file, text, today = new Date()) {
  const stem = file.split('/').pop().replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim(), lines = text.split(/\r?\n/), first = lines.find((l) => l.trim()) ?? '';
  const title = first.match(/^#\s+(.+)/)?.[1].trim(), split = (title ?? first).match(/^(.{2,40}?)(?:\s+[-–—|]\s+|\s*,\s+|\s+\()([^)]{2,60})\)?$/);
  const same = split && stem.toLowerCase().startsWith(split[1].toLowerCase().split(' ')[0]);
  let name = same ? split[1] : title && !THING.test(title) ? title : stem;
  if (name === name.toLowerCase()) name = name.replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const role = text.match(ROLE)?.[1].trim() ?? (same && !readDate(split[2], today) ? split[2].trim() : '');
  const entries = lines.filter((l) => DATED.test(l)).map((l) => readDate(l.replace(DATED, '').slice(0, 24), today)).filter((d) => d && daysTo(d.date, today) <= 0).sort((a, b) => b.date - a.date);
  const last = when(text.match(LAST), today) ?? entries[0], next = when(text.match(NEXT), today);
  const boxes = text.match(/^\s*[-*+] \[[ xX]\]/gm) ?? [], open = boxes.filter((b) => b.includes('[ ]')).length || (text.match(/\bnot done\b|^\s*[-*+]?\s*to-?do\b/gim) ?? []).length;
  const late = next?.date && daysTo(next.date, today) < 0;
  return {
    person: ROLE.test(text) || (!THING.test(name) && !!(last || next) && (!!text.match(LAST) || !!text.match(NEXT) || /\b(he|she|they|him|her|his|their|them)\b/i.test(text))),
    file, name, initials: name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
    line: [role, last ? `last talked ${say(last, today)}` : 'last talk not set'].filter(Boolean).join(', '),
    due: next ? (late ? `was ${say(next, today)}` : say(next, today)) : 'not set',
    // "Nothing open" is only true of a note that keeps a list.
    open: open ? `${open} open` : boxes.length ? 'Nothing open' : '',
    next: next?.date, last: last?.date, unclear: !!(last && !last.date) || !!(next && !next.date),
  };
}

/** Whoever is due comes first. Then a date nobody can read, then the longest since they talked, then no dates at all. */
export const byDue = (a, b) => {
  const rank = (p) => (p.next ? 0 : p.unclear ? 1 : p.last ? 2 : 3);
  return rank(a) - rank(b) || (a.next ?? a.last ?? 0) - (b.next ?? b.last ?? 0) || a.name.localeCompare(b.name);
};

/* ---------- A table of numbers ---------- */
function split(text, sep, quotes = true) {
  const rows = []; let row = [], cell = '', inside = false;
  const end = () => { row.push(cell.trim()); cell = ''; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inside) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else inside = false; }
    else if (c === '"' && quotes && !cell.trim()) { inside = true; cell = ''; }
    else if (c === sep) end();
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; end(); rows.push(row); row = []; }
    else cell += c;
  }
  if (cell || row.length) { end(); rows.push(row); }
  return { rows, inside };
}
const common = (list) => { const n = new Map(); for (const x of list) n.set(x, (n.get(x) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] ?? [0, 0]; };
const OWN = 'the file’s own total', TOTAL = /^((sub|grand)[- ]?)?totals?:?$/i;

/**
 * A CSV or TSV the way programs export them. rows are numbered like a spreadsheet, so the top line of the file is row 1.
 * Every row with something in it comes back. One with a skip shows in the table and stays out of the totals, and skip says why.
 * above is what the file says before its headings. problem is a sentence to show, and with no rows it goes where the table would.
 */
export function readTable(text) {
  text = text.replace(/^\uFEFF/, '');
  // A new Excel file starts with PK, like every zip. An old one starts with bytes that turn into these when they're read as text.
  const excel = /^PK\x03\x04/.test(text) ? '.xlsx' : /^(\uFFFD+|\xD0\xCF)\x11/.test(text) ? '.xls' : '';
  if (excel || text.includes('\0')) return { head: [], rows: [], above: [], sep: '', problem: excel ? `This is an Excel file, even though its name ends in .csv. Change the end of the name to ${excel} and open it, then save it as CSV. In Excel that’s File, Save As, CSV UTF-8. In Numbers it’s File, Export To, CSV.` : 'This file isn’t plain text, so there’s no table to show.' };
  const start = text.slice(0, 20000), score = (sep) => { const [width, n] = common(split(start, sep).rows.filter((r) => r.some(Boolean)).map((r) => r.length)); return width > 1 ? n * 100 + width : 0; };
  const sep = [',', ';', '\t', '|'].sort((a, b) => score(b) - score(a))[0];
  let { rows: raw, inside } = split(text, sep);
  if (inside) raw = split(text, sep, false).rows;
  const all = raw.map((cells, n) => ({ row: n + 1, cells })).filter((r) => r.cells.some(Boolean));
  if (!all.length) return { head: [], rows: [], above: [], sep, problem: '' };
  const width = common(all.map((r) => r.cells.length))[0], full = (r) => r.cells.filter(Boolean).length;
  const top = Math.max(0, all.findIndex((r) => full(r) >= Math.min(width, Math.max(2, Math.ceil(width * 0.6)))));
  const names = !all[top].cells.some((c) => (readNumber(c) && !/^(19|20)\d\d$/.test(c)) || /^\d{4}-\d\d-\d\d/.test(c));
  const head = Array.from({ length: width }, (_, n) => (names && all[top].cells[n]) || `Column ${n + 1}`);
  const rows = all.slice(names ? top + 1 : top).map(({ row, cells }) => {
    const extra = cells.slice(width).some(Boolean), skip = cells.some((c) => TOTAL.test(c)) ? OWN : extra ? `${cells.length} cells where the others have ${width}` : '';
    return { row, cells: Array.from({ length: width }, (_, n) => (extra && n === width - 1 ? cells.slice(n).join(', ') : cells[n] ?? '')), skip };
  });
  return { head, rows, above: all.slice(0, top).map(({ row, cells }) => ({ row, words: cells.filter(Boolean).join(' ') })), sep, problem: inside ? 'A quote mark in this file never closes, so some cells may be split in the wrong place.' : '' };
}

/** One cell as a number, with its currency. Nothing back means it isn't one. comma means 1.234,50 instead of 1,234.50. */
export function readNumber(cell, comma = false) {
  let t = cell.replace(/[\u00a0\u202f]/g, ' ').replace(/\u2212/g, '-').trim(), minus = false, money = '';
  const take = (test, does) => { t = t.replace(test, (...m) => { does(m); return ''; }).trim(); };
  const sign = () => { minus = !minus; }, coin = ([m]) => { money ||= m.trim(); };
  if (/^\(.*\)$/.test(t)) { sign(); t = t.slice(1, -1).trim(); }
  take(/^-/, sign); take(/^(?:[A-Z]{1,2}(?=\p{Sc}))?\p{Sc}|^[A-Z]{3}(?=[ \d-])/u, coin); take(/^-/, sign);
  take(/(?<=\d) ?(?:\p{Sc}|[A-Z]{3})$/u, coin); take(/(?<=\d)-$/, sign);
  const [group, point] = comma ? ['[. ]', ','] : ['[, ]', '\\.'];
  if (/^0\d/.test(t) || !new RegExp(`^(\\d+|\\d{1,3}(${group}\\d{3})+)?(${point}\\d+)?$`).test(t) || !/\d/.test(t)) return;
  const plain = t.replace(new RegExp(group, 'g'), '').replace(',', '.');
  return { value: minus ? -plain : +plain, places: plain.split('.')[1]?.length ?? 0, money };
}

/**
 * Add up a column. counted + blank + unread + left is every row, so nothing goes missing.
 * total is undefined when it wouldn't mean anything, and why says so.
 */
export function addUp({ rows, sep }, col) {
  const use = rows.filter((r) => !r.skip), cells = use.map((r) => r.cells[col]), has = (test) => cells.some((c) => test.test(c.replace(/[^\d.,]/g, '')));
  // ponytail: 1.234 on its own is read as one and a bit, unless the file's separators say otherwise. Ask when it matters.
  const comma = has(/,\d{1,2}$/) ? !has(/\.\d{1,2}$/) : sep === ';' && has(/\d\.\d{3}$/) && !has(/\.\d{1,2}$/);
  const read = use.map((r) => ({ row: r.row, words: r.cells[col], number: readNumber(r.cells[col], comma) }));
  const counted = read.filter((r) => r.number), unread = read.filter((r) => r.words && !r.number), blank = read.filter((r) => !r.words), left = rows.filter((r) => r.skip).map((r) => ({ row: r.row, words: r.cells.filter(Boolean).join(', '), why: r.skip }));
  const coins = [...new Set(counted.map((r) => r.number.money).filter(Boolean))], up = 10 ** Math.max(0, ...counted.map((r) => r.number.places));
  const why = coins.length > 1 ? `It mixes ${coins.join(' and ')}` : !counted.length ? 'No numbers in it' : '';
  return { total: why ? undefined : counted.reduce((sum, r) => sum + Math.round(r.number.value * up), 0) / up, why, counted: counted.length, blank, unread, left, places: Math.log10(up), money: coins[0] ?? '', values: new Map(counted.map((r) => [r.row, r.number.value])) };
}

/** Worth a total? Mostly numbers, and not order numbers, phone numbers or years. */
export function isAmount(table, col) {
  const { counted, unread } = addUp(table, col);
  return counted > 0 && counted >= unread.length && !/^(#|id|no\.?|nr|number|order|invoice|ref(erence)?|code|sku|phone|tel|zip|post ?code|year)$|\b(id|no\.?|number|code|phone|ref)$/i.test(table.head[col]);
}

/** The line under the table. */
export function countWords({ counted, blank, unread, left }) {
  const skipped = blank.length + unread.length + left.length, rows = (n) => `${n.toLocaleString('en')} row${n === 1 ? '' : 's'}`;
  return `${rows(counted)} counted, ${skipped ? `${skipped.toLocaleString('en')} skipped` : 'none skipped'}`;
}
/**
 * The line under the total, for amounts that are in the file and not in the sum. It's why the chat can come to another number.
 * The file's own total and blank cells aren't here, because neither one changes the answer.
 */
export function missed({ unread, left, why }, most = 2) {
  const rows = [...unread, ...left.filter((r) => r.why !== OWN)].sort((a, b) => a.row - b.row), more = rows.length - most;
  return rows.length ? `${why ? 'Not counted' : 'Not in this total'}: ${rows.slice(0, most).map((r) => `row ${r.row}, “${r.words}”`).join(', and ')}${more > 0 ? `, and ${more} more` : ''}` : '';
}
/** Everything the total left out, for leftOut(). */
export const skipped = ({ blank, unread, left }) => [...unread.map((r) => ({ words: `Row ${r.row}, “${r.words}”`, why: 'Not a number', short: `row ${r.row}` })), ...left.map((r) => ({ words: `Row ${r.row}, ${r.why}`, why: r.words, short: `row ${r.row}` })), ...blank.map((r) => ({ words: `Row ${r.row}, blank`, why: '', short: `row ${r.row}` }))];
