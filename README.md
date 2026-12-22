# ContextRewind

Developer handoffs · by Mudassir Abbas

Record the current goal, decisions, pending work and Git context. Save a checkpoint. Later open it from History, tick completed actions, use Resume unfinished work, then save a new snapshot. Markdown export preserves the original checkpoint. The next action is the first unfinished task or a changed file to inspect.

## Local Git helper

From a trusted repository with at least one commit, run node followed by the full quoted path to capture.mjs. It writes checkpoint.json in that working directory without overwriting an existing file. Open Git context to import it. Review branch, filenames and commit subjects for private information before sharing. No background clipboard or editor surveillance. The helper reads Git metadata and cannot reconstruct unsaved editor buffers.

## Launch

Use Node.js 24 or newer. No package downloads are required. Extract the folder first. On Windows double-click **Start.cmd**, or run `node server.mjs` from this folder and open [the workspace](http://127.0.0.1:4312). Stop with Ctrl+C. Change the PORT environment variable when launching manually to pick another port.

## Verification and internals

Run `node --test test.mjs`. The suite checks the engine, a real HTTP round trip, local origin controls and storage behavior. The front end is in index.html, style.css and ui.js. The server calls run(input) in engine.mjs. See the sample object in test.mjs for a request. POST /api/run accepts JSON up to 8 MiB, with the X-Session value from the local page. Responses provide a title and project-specific fields.

Responses are retained locally in .data/history.sqlite in plain text. History can open or delete any of the latest 60 saved results. GET /api/history lists results, GET or DELETE /api/history/{id} opens or removes one. Send save=false as a JSON boolean to skip persistence. Keep the data folder private. This single-user tool listens on loopback. Do not expose it through a public tunnel or share the session token.
