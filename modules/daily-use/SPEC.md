# Daily use · optional after P2

Pick the friction that came up in the interview. Record enabled workflows in the lock and omissions in the decision log. The host stores private state under its own application directory.

### Capture

Open a reviewable draft from an explicit screenshot selection, clipboard text or a browser URL. Acquire screen permission only on demand. If permission is denied, keep ordinary paste working. Show the destination workspace, image and URL before sending. Strip credentials, fragments and query parameters from inferred URLs. Cancel discards the temporary image. A retry after reconnect must attach the same selection only once.

### Aside and background work

Select part of a response and ask a side question. Scope it to that selection and the originating session. Keep the main draft and running turn untouched. Only insert an answer back into chat on explicit request. Expand a background task to inspect its parent, latest public output, elapsed time and available usage. Never display private model reasoning or assume a disconnected task finished.

### Local history

Use the authenticated session summary and telemetry contracts. Count a prompt once at send, a turn at termination, and a chat once at creation. Use unique event IDs for retries. Bucket by the chosen reporting timezone. Pause collection, rotate by retention window, and let the owner clear telemetry independently of chat history.

* Keep foreground activity separate from accumulated worker duration. Concurrent workers can add up to more than 24 hours in one day.
* Sessions retained now and chats created since tracking began have different denominators. Display the date window for each series. Use an unknown value for missing coverage.
* Store counts and durations only in rollups. Exclude message text, screenshots, URLs, paths, tokens used for authentication and customer identifiers. Never export without the owner's action.

### Proof

Use a disposable project and a real session. Run the enabled AC-DAILY scenarios, reopen the app, compare the persisted result to the intended workspace and clean up test data. Record skipped workflows explicitly.
