# The Desktop App

What they end up with is an app. It has their name and icon, it opens from Applications or the Dock, and closing its window doesn't stop the work. Build it in Part B of [Phase 0](../phases/P0-vertical-slice.md).

A page in the browser is the fallback, for someone who can't or doesn't want to install the tools below. It's the same page, so nobody loses anything by starting there and adding the window later.

---

## 1. What It Takes

Measured on an Apple silicon Mac in December 2026, starting with no Rust installed. Check what they already have, say what's missing with its size, and get a yes for each one.

| Tool | Disk | Needed for |
| --- | --- | --- |
| Apple's Command Line Tools | 2.1 GB | Every build on a Mac. Often there already, because git uses it. The full Xcode isn't needed. |
| Rust, smallest install (`--profile minimal`) | 0.5 GB | The window |
| Rust packages for Tauri | 0.2 GB | The window |
| Go | 0.2 GB | The background service |
| Node | 0.2 GB | The page |
| The window's build folder | 0.9 GB | Only while building. Delete it afterwards and it comes back next time. |

So someone who already has the Command Line Tools needs about 2 GB while it builds and about 1.1 GB after that. The finished window came to 12 MB. A first bare window took about a minute to compile on an M2 Pro.

Linux needs the WebKitGTK development packages from their own package manager. Those sizes haven't been measured.

Build a release version once at the end. Debug builds make that folder many times bigger.

---

## 2. One Page, Two Ways In

The background service serves the page. The window is a small Tauri program that opens that page. The browser opens the same address.

- **The window signs itself in.** Its native side reads the token file, asks for a one-time code and opens the page with it ([architecture, section 4](./architecture.md#4-security--trust-boundaries)). The token never goes into the page.
- **The page gets one native command,** dragging the window by its top strip, and only from its own address. In Tauri that's a capability with `remote.urls` set to the exact local address and `core:window:allow-start-dragging`. Everything else is refused.
- **The window stays on its own address.** A link in a reply opens in their normal browser.

Why not bundle the page inside the window? Then there would be two copies to keep in step, and the browser fallback would be a second thing to build and test.

---

## 3. The Work Outlives the Window

- **The service belongs to the computer, not to the window.** On a Mac it's a launchd agent with its own label, in `~/Library/LaunchAgents`. On Linux it's a `systemd --user` unit. It starts at sign-in and comes back if it crashes. Look at the labels already there first, and never reuse or touch one.
- **Keep the service's program outside the app,** in `<stateDir>/bin`. Replacing the app then can't pull the program out from under a running chat.
- **The red button and `Cmd+Q` only close the window.** Opening it again from the Dock shows the same chat, still going or finished.
- **Opening the app when the service is off** starts it, waits a few seconds, and says so in plain words with a **Try again** button if it doesn't answer. Never an empty window.
- Opening the app twice brings the first window forward.
- The window comes back at the size and place they left it.

### Things that go wrong here

- **A service started by the computer doesn't get their terminal's settings.** `claude` won't be on its path. Save the full path of the AI tool, and read `PATH` and the AI tool's own settings from their login shell when the service starts. If they sign in with a key in an environment variable, take it from there too. Never write a key into the launchd or systemd file.
- **Test it the way they'll run it.** Send a message through the installed service. A service started from the chat that's building it borrows that chat's sign-in, and hides this problem.
- **Folders like Documents, Desktop and Downloads** make macOS ask whether the service may read them. Tell them the question is coming, or suggest a folder outside those.
- **macOS shows a notice** that a background item was added. Tell them that one is yours.

---

## 4. Name, Icon and Install

- Use the name they chose everywhere: the app, the window, the menu, the Dock. Give it an identifier made from their name and the app's, in the form `local.<their name>.<the app>`.
- **Draw a simple icon.** A rounded square in their accent with one plain shape that fits their work, such as a page, a waveform or a play triangle. Keep it readable at 32 pixels and leave a margin so it matches its neighbours in the Dock. Draw it as an SVG and let `tauri icon` make the sizes. Never use another company's mark.
- **Install it** to `/Applications`, or `~/Applications` if they don't have admin rights. On Linux, make a `.deb` or an AppImage with a menu entry. Then open it from there, not from the build folder.
- An app built on their own computer opens without a warning. It isn't signed with Apple, so a copy they send to somebody else won't.
- **Give them three plain commands** in the README: update, stop, and uninstall. Uninstall closes the window first, then removes the app, the service and the window's leftovers in `~/Library`. It asks before it deletes their chats, and it never touches their work.

---

## 5. When They Can't

If they say no to the tools, don't have the space, or the build fails twice for a reason you can't fix, use the browser page. Say which one happened. Record `shell: web-browser` in the lock with the reason, and tell them how to add the window later.

Don't call the browser page a desktop app.
