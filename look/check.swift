// Takes pictures of the app and checks what a script can check. A person or an AI still has to look at them.
// It uses the Mac's own web view, the same one the window uses. No browser, and no screen recording permission.
//
//   mkdir -p .recipe/look
//   swiftc look/check.swift -o .recipe/look/check          # about a minute, once
//   .recipe/look/check "http://127.0.0.1:PORT/#code=ONE-TIME-CODE" .recipe/look
//
// Needs one chat with a reply and one that's waiting for permission. In the first, point at a file and ask for a list,
// so both show up in the pictures. It also opens the app again, to see that they land in the chat they were in.
// If your page needs a new code each time, make two and add --again "<second address>".
// Exits 1 when something's wrong.
import WebKit

let args = CommandLine.arguments
guard args.count > 2 else { print("usage: check <address or page.html> <folder> [--again address] [--run file.js] [--craft name]"); exit(2) }
func option(_ n: String) -> String? { args.firstIndex(of: n).flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } }
let out = URL(fileURLWithPath: args[2]); try? FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

final class Loaded: NSObject, WKNavigationDelegate {
  var done = false, failed: String?
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { done = true }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { failed = e.localizedDescription }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { failed = e.localizedDescription }
}
func wait(_ s: Double) { RunLoop.main.run(until: Date().addingTimeInterval(s)) }

NSApplication.shared.setActivationPolicy(.prohibited)
let setup = WKWebViewConfiguration()
setup.websiteDataStore = .nonPersistent()
setup.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
let early = "window.lookErrors=[];addEventListener('error',e=>lookErrors.push(e.message||('Did not load: '+(e.target.currentSrc||e.target.src||e.target.href||'?').split('?')[0].slice(-60))),true);addEventListener('unhandledrejection',e=>lookErrors.push(String(e.reason)));window.lookCraft=\(option("--craft").map { "'\($0)'" } ?? "undefined");"
setup.userContentController.addUserScript(WKUserScript(source: early, injectionTime: .atDocumentStart, forMainFrameOnly: true))
// A clip or a track only loads in a view that's in a window, so this one sits far off the screen.
let window = NSWindow(contentRect: NSRect(x: -9000, y: -9000, width: 1280, height: 820), styleMask: [.borderless], backing: .buffered, defer: false)
window.orderFrontRegardless()
var page = WKWebView(), loaded = Loaded()

func js(_ code: String) -> Any? {
  var answer: Any?, back = false
  page.evaluateJavaScript(code) { v, e in answer = v; if let e { print("page script:", (e as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? e) }; back = true }
  while !back { wait(0.02) }
  return answer
}
func until(_ code: String, _ s: Double) -> Bool { let end = Date().addingTimeInterval(s); while Date() < end { if js("!!(\(code))") as? Bool == true { return true }; wait(0.1) }; return false }

var problems: [String] = [], pictures: [String] = []
func wrong(_ s: String) { if !problems.contains(s) { problems.append(s) } }

/// Opens the app in a view of its own, the way starting it again does. It keeps what the page saved on this computer.
func open(_ address: URL) {
  page = WKWebView(frame: NSRect(x: 0, y: 0, width: 1280, height: 820), configuration: setup); loaded = Loaded()
  page.navigationDelegate = loaded; window.contentView = page
  if address.isFileURL { page.loadFileURL(address, allowingReadAccessTo: address.deletingLastPathComponent()) } else { page.load(URLRequest(url: address)) }
  for _ in 0..<150 where !loaded.done && loaded.failed == nil { wait(0.1) }
  if !loaded.done { print("The page didn't open: \(loaded.failed ?? "no answer in 15 seconds")"); exit(1) }
  if let run = option("--run") {
    let name = URL(fileURLWithPath: run).lastPathComponent
    _ = js("{const s=document.createElement('script');s.type='module';s.src='\(name)';document.head.append(s)};0")
  }
}
let address = args[1].contains("://") ? URL(string: args[1])! : URL(fileURLWithPath: args[1]).absoluteURL
open(address)
guard until("document.querySelector('.app') && document.querySelector('.chats .chat')", 10) else {
  print("The page opened, but there's no chat list in it.\nIt needs the class names from look/page.html, a fresh one-time code, and at least one chat.\nOn screen: \(js("document.body.innerText.slice(0,200)") ?? "")"); exit(1)
}
wait(1)
if !until("[...document.querySelectorAll('.panel video, .panel audio')].every(m => !(m.currentSrc || m.src) || m.readyState > 0)", 8) { wrong("The clip or track in the panel didn't load, so Play won't work") }

// The window's own buttons aren't part of the page, so draw where they'll be.
_ = js("document.documentElement.dataset.app='mac';{const d=document.createElement('div');d.id='look-buttons';d.style.cssText='position:fixed;left:13px;top:10px;z-index:9;display:flex;gap:9px;pointer-events:none';d.innerHTML=['#ff5f57','#febc2e','#28c840'].map(c=>`<i style=\"width:12px;height:12px;border-radius:50%;background:${c}\"></i>`).join('');document.body.append(d)};0")

let measure = #"""
(() => {
  const bad = [], cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const px = (c, under) => { cx.clearRect(0,0,1,1); if (under) { cx.fillStyle = under; cx.fillRect(0,0,1,1); } cx.fillStyle = c; cx.fillRect(0,0,1,1); return [...cx.getImageData(0,0,1,1).data]; };
  const lum = c => { const f = c.slice(0,3).map(v => (v /= 255) <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4); return .2126*f[0]+.7152*f[1]+.0722*f[2]; };
  const behind = e => { const stack = []; for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; stack.push(c); if (px(c)[3] === 255) break; } let o = 'white'; for (const c of stack.reverse()) o = `rgb(${px(c, o).slice(0,3)})`; return o; };
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && s.visibility !== 'hidden' && e.checkVisibility?.({ checkOpacity: true }) !== false; };
  const all = s => [...document.querySelectorAll(s)].filter(seen), short = t => `“${t.trim().replace(/\s+/g,' ').slice(0,40)}”`;
  for (const e of all('body *')) {
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || e.closest(':disabled, #look-buttons, select, option')) continue;
    const s = getComputedStyle(e), b = behind(e), x = lum(px(s.color, b)), y = lum(px(b)), ratio = (Math.max(x,y)+.05)/(Math.min(x,y)+.05), t = e.textContent;
    if (ratio < 4.5) bad.push(`Hard to read, ${ratio.toFixed(1)} to 1: ${short(t)}`);
    if (parseFloat(s.fontSize) < 12) bad.push(`Text under 12px: ${short(t)}`);
    if (e.scrollWidth > e.clientWidth + 1 && s.display !== 'inline' && s.overflowX !== 'visible' && s.overflowX !== 'auto' && s.overflowX !== 'scroll' && s.textOverflow !== 'ellipsis') bad.push(`Text cut off: ${short(t)}`);
    if (!e.closest('.exact, pre, code, details[open]') && /(\/Users\/|\/home\/|\/private\/)\S/.test([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''))) bad.push(`A full path on screen: ${short(t)}`);
    if (/^(idle|running|needs_approval|tool_use|Bash|undefined|null|NaN)$/.test(t.trim())) bad.push(`A program's word on screen: ${short(t)}`);
    if (/[\uFFFD\0-\x08]/.test(t)) bad.push(`Not words: ${short(t)} That file isn't plain text. Say what it is instead`);
    if (/(^|\s)1 (seconds|minutes|files|commands|lines)\b/.test(t)) bad.push(`Should be one, not many: ${short(t)}`);
  }
  for (const m of all('.mine')) if (/(^|\s)@[^\s@][^@\n]*?\.[a-z][a-z0-9]{0,4}(?![\w.])/i.test(m.textContent)) bad.push(`A sent message shows the file as typed: ${short(m.textContent)} Use sentMessage(), so it's a small quote`);
  for (const box of all('.reply, .note, .sheet')) {
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) if (!(n.parentElement.closest('pre, code') && (box.matches('.reply') || box.children.length > 1)) && (!n.previousSibling || n.previousSibling.nodeName === 'BR' ? /^\s*([-*+•](\s|$)|#{1,6}\s|>\s|```|\|.*\|)/m : /\*\*[^*\s][^*]*\*\*|^\s*```/m).test(n.textContent)) { bad.push(`Raw Markdown on screen: ${short(n.textContent)} Use markdown()`); break; }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('The window scrolls sideways');
  for (const r of all('.panel :is(.plus, .minus), .panel .row.on')) { const box = r.closest('.diff, .rows'); if (!box) continue; const edge = parseFloat(getComputedStyle(box).borderRightWidth), gap = Math.max(box.getBoundingClientRect().right - edge - r.getBoundingClientRect().right, box.offsetWidth - box.clientWidth - 2 * edge); if (gap > 2 && !(box.matches('.rows') && box.scrollHeight > box.clientHeight + 1)) { bad.push(`A colored row stops ${Math.round(gap)} pixels short of its box: ${short(r.textContent)}`); break; } }
  const names = all('.chat').map(c => c.firstElementChild.textContent.trim());
  for (const n of new Set(names)) { if (names.filter(m => m === n).length > 1) bad.push(`Two chats called ${short(n)}`); if (/^(new chat|untitled)/i.test(n)) bad.push('A chat called “New chat” in the list'); if (/\s(a|an|the|and|or|of|i|did)$/i.test(n)) bad.push(`A chat name cut off mid-sentence: ${short(n)}`); }
  for (const c of all('.chat')) { const n = c.firstElementChild; if (n.scrollHeight > n.clientHeight + 2 || n.scrollWidth > n.clientWidth + 1) bad.push(`A chat name doesn't fit in the list: ${short(n.textContent)}`); }
  for (const e of all('button, input, select, a')) { const r = e.getBoundingClientRect(); if (r.left < 76 && r.top < 32) bad.push(`Something sits under the window's own buttons: ${short(e.textContent || e.ariaLabel || e.id)}`); }
  const chat = document.querySelector('main')?.getBoundingClientRect().width ?? 0; if (chat < 479) bad.push(`The chat is only ${Math.round(chat)} pixels wide`);
  for (const area of ['nav', '.composer', '.card', '.panel']) for (const a of all(area)) { const n = [...a.querySelectorAll('.btn.main')].filter(seen).length; if (n > 1) bad.push(`${n} filled buttons in one place (${area})`); }
  for (const [area, least] of [['nav', 2], ['.composer', 4]]) { const n = all(`${area} svg`).length; if (all(area).length && n < least) bad.push(`Icons missing in ${area}: ${n} of ${least}`); }
  for (const m of all('select')) if (!m.selectedOptions[0]?.textContent.trim()) bad.push(`An empty menu: ${m.ariaLabel || m.id}`);
  if (all('h1').some(h => !h.textContent.trim())) bad.push('The chat has no name at the top');
  for (const i of all('img')) if (!i.complete || !i.naturalWidth) bad.push('A picture that did not load');
  const heads = all('.app > * > header').map(h => Math.round(h.getBoundingClientRect().top)); if (heads.some(t => t > 1)) bad.push('Empty space above the headings');
  for (const t of all('.sheet-table, .panel table')) {
    const box = (t.closest('.sheet-table') ?? t.parentElement), edge = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth;
    for (const c of [[...t.querySelectorAll('thead .num')].at(-1), [...t.querySelectorAll('tfoot tr:first-child td')].filter(c => c.textContent.trim()).at(-1)]) if (c && c.getBoundingClientRect().right > edge + 1) { bad.push(`The last amount is cut off at the right: ${short(c.textContent)}`); break; }
  }
  for (const box of document.querySelectorAll('.bars')) {
    const bars = [...box.querySelectorAll('i')].map(i => ({ r: i.getBoundingClientRect(), v: +getComputedStyle(i).getPropertyValue('--v') })).filter(b => b.r.height && b.v > 0), top = bars.reduce((a, b) => b.v > a.v ? b : a, bars[0]);
    if (bars.some(b => Math.abs(b.r.bottom - top.r.bottom) > 1)) bad.push("The chart's bars don't stand on the same line");
    if (bars.some(b => Math.abs(b.r.height - Math.max(2, b.v / top.v * top.r.height)) > 1)) bad.push("The chart's bars aren't as tall as their amounts say");
  }
  for (const e of all('.panel div, .panel section')) if (!e.childElementCount && !e.textContent.trim() && e.clientHeight > 40 && parseFloat(getComputedStyle(e).borderTopWidth)) bad.push(`An empty box in the panel (${e.className || e.id || 'no class'}). Leave it out when there's nothing to show`);
  const panel = all('.panel')[0];
  if (panel) {
    const rows = [...panel.querySelectorAll('.rows.files .row')];
    if (rows.length && !panel.querySelector('.rows.files .row.on')) bad.push('Nothing in the panel is chosen yet. Choose the first file that opens');
    if (panel.querySelector('.screen')) {
      const v = panel.querySelector('.screen video'); if (rows.some(r => r.querySelector('img.still')) && !v?.poster && !(v?.readyState > 1)) bad.push('The player is empty. Show the chosen clip\'s still in it');
      if (rows.length && !rows.some(r => r.querySelector('img.still'))) bad.push('No clip has a picture');
      if (rows.length && panel.querySelector('.screen').getBoundingClientRect().top > rows[0].getBoundingClientRect().top) bad.push('The player belongs above the list');
    }
    if (!rows.length && !panel.querySelector('.empty, .sheet, table')) bad.push('The panel is empty and does not say what goes there');
    if (!panel.querySelector('.left, .empty')) bad.push('The panel has nowhere to say what it left out. Keep the .left from page.html and fill it with leftOut()');
    if (!panel.querySelector('.point, .empty, .diff')) bad.push('The panel has no way to point at something');
  }
  return bad;
})()
"""#

func picture(_ name: String, _ w: CGFloat, _ h: CGFloat, dark: Bool) {
  page.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
  window.setContentSize(NSSize(width: w, height: h)); wait(0.7)
  for b in js(measure) as? [String] ?? ["The checks couldn't run"] { wrong("\(b)  [\(name)]") }
  var image: NSImage?, back = false
  page.takeSnapshot(with: nil) { i, _ in image = i; back = true }
  while !back { wait(0.05) }
  guard let data = image?.tiffRepresentation, let png = NSBitmapImageRep(data: data)?.representation(using: .png, properties: [:]) else { return wrong("No picture of \(name)") }
  try! png.write(to: out.appendingPathComponent("\(name).png")); pictures.append("\(name).png")
}

let scenes: [(String, String, String, String)] = [
  ("1-new-chat", "document.querySelector('#new-chat')", "[...document.querySelectorAll('.welcome button')].filter(b=>b.checkVisibility()).length>1", "a new chat with a heading and at least two starters"),
  ("2-chat", "[...document.querySelectorAll('.chats .chat:not(.needs)')][0]", "document.querySelector('.log .reply')?.textContent.trim()", "a chat with a reply. Send one real message first"),
  ("3-permission", "document.querySelector('.chats .chat.needs')", "document.querySelector('.card [data-answer]')", "a permission card. Ask a chat to run a harmless command, and leave the card waiting"),
]
for (name, click, ready, what) in scenes {
  _ = js("(\(click))?.click();0")
  guard until(ready, 5) else { wrong("Couldn't find \(what)"); continue }
  if name == "3-permission" {
    if js("[...document.querySelectorAll('.log .step')].some(s=>s.querySelector('.spin'))") as? Bool == true { wrong("A step reads as if it's happening while the card still needs an answer") }
    if js("[...document.querySelectorAll('.card details')].some(d=>d.open)") as? Bool == true { wrong("The exact command should start folded away") }
    if js("[...document.querySelectorAll('.card')].every(c=>c.querySelector('.change:not([hidden]), details:not([hidden]) .exact')?.textContent.trim())") as? Bool != true { wrong("The card doesn't hold the exact command or change") }
  }
  picture("\(name)-light", 1280, 820, dark: false)
  picture("\(name)-dark", 1280, 820, dark: true)
}
_ = js("(\(scenes[1].1))?.click();0"); wait(0.5)
picture("4-small-window", 960, 700, dark: true)
for e in js("lookErrors") as? [String] ?? [] { wrong("Error in the page: \(e)") }

// Open it again, the way the Dock does. They should land in the chat they were in.
let inChat = "document.querySelector('.chats .chat.on')?.firstElementChild.textContent.trim() ?? 'New chat'", was = js(inChat) as? String ?? ""
var again = URLComponents(url: address, resolvingAgainstBaseURL: false)!; again.fragment = nil
open(option("--again").flatMap { URL(string: $0) } ?? again.url!)
if !until("document.querySelector('.chats .chat')", 10) { wrong("Couldn't see which chat opens the second time, because the page wants a new code. Make a second one and add --again \"<address with it>\"") }
else if !until("(\(inChat)) !== 'New chat'", 3) || js(inChat) as? String != was { wrong("Opening the app again lands on “\(js(inChat) as? String ?? "")”, not the chat they were in, “\(was)”") }

let result = problems.isEmpty ? "PASS" : "FIX THESE"
var report = "\(result)  \(ISO8601DateFormatter().string(from: Date()))\n" + problems.map { "- \($0)\n" }.joined()
report += "\nPictures: \(pictures.joined(separator: ", "))\nNow open them and look. This script can't tell whether it's nice.\n"
try! report.write(to: out.appendingPathComponent("report.txt"), atomically: true, encoding: .utf8)
print(report); exit(problems.isEmpty ? 0 : 1)
