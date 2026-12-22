# ADR 09 — Embedded Pages and Remote Screens Are Guests

- **Status:** Accepted (optional module feature)
- **Date:** 2026-12-22

## Context

A page preview and a remote screen both bring something the studio doesn't control inside its own window. That window talks to a daemon that can run shell commands. A careless preview proxy also lets any page reach the private network through the daemon.

## Decision

Treat both as guests. They get a frame to draw in and nothing else.

**Page previews**

1. Load pages in a sandboxed frame with no access to the studio, its storage or its token.
2. When a site refuses framing, the daemon can fetch a read-only copy. Allow only `http` and `https` GET requests. Refuse addresses with a username or password in them. Resolve the host, refuse loopback, link-local and private ranges, then connect to the exact address that passed. A name can give a different answer the second time. Do the same for the probe and for every redirect.
3. Limit the fetch. The reference allows 15 seconds, 12 MiB and 6 redirects.
4. Send the copy with a `Content-Security-Policy: sandbox` response header that turns off scripts, forms and same-origin access. The frame's own sandbox doesn't help if someone opens the copy's address directly.
5. Give the copy its own short-lived token that works for the preview route only (30 minutes in the reference). Never put the daemon token in a frame address.
6. A local development server loads directly in the frame. It never goes through the fetcher.

**Remote screens**

1. Connect only to loopback, the local network or the private mesh. Check the address a name resolves to, and refuse everything else.
2. The daemon holds the password and signs in. The viewer gets a single-use token with a life measured in seconds (45 in the reference).
3. Save a login only when the person asks. Keep it in the encrypted vault, and say so if the machine's keychain isn't available.
4. Drop the connection when the window is hidden or idle. A forgotten remote desktop is an open door.
5. No agent gets this control. It's a tool for the person.

## Consequences

- Some sites look wrong in the fetched copy because their scripts don't run. Label the view and offer the person's own browser.
- The daemon now makes outbound requests on request, so the address checks need tests of their own.
- Turning these features off removes their routes. Hiding the button isn't enough.
