# Changed files — Socket.IO V1 + Lab V4

This is a **changed-files-only patch** for the project archive you supplied. It does not contain the complete application.

## Copy these paths into the project root

- `app.js` — simplified application entry point.
- `package.json` — adds `test:socketio:v1`.
- `http/v1/` — Hono HTTP/static route setup moved out of `app.js`.
- `ws/socketio/v1/` — versioned Socket.IO backend implementation. Existing `ws/v1` through `ws/v6` are untouched.
- `public/ws-lab/v4/` — new compact Socket.IO frontend based on your existing Lab V3 folder discipline.
- `public/ws-lab/index.html` — adds/points the Socket.IO Lab V4 entry card.

## Copy procedure

1. Extract this ZIP into a temporary folder.
2. Copy the listed files/folders into your existing `appointment-notifier-v1` project, preserving paths and allowing `app.js` and `package.json` to be replaced.
3. Do not copy or replace any other project folders.
4. Run `npm install` only if your local dependency tree is not current; no new runtime package was added by this patch.
5. Run `npm start` and open `/ws-lab/v4/`.
6. Run `npm run test:socketio:v1` for the backend protocol tests.

## Notes

- Socket.IO implementation is versioned at `ws/socketio/v1/`. Legacy raw-WebSocket versions under `ws/v1` through `ws/v6` are preserved.
- Hono route/static configuration is in `http/v1/index.js`; `app.js` only loads the app, starts the HTTP server, attaches Socket.IO, and logs startup.
- Lab V4 preserves the `bindings.json`, `actions.js`, and `index.js` pattern for Socket Lines, Display, and Doctor.
- Display and Doctor each have side-by-side JSON editors and their own JSON event log. Socket Lines remains the overall communication log.
- This patch preserves the agreed protocol behavior; it does not add broadcast or application-message delivery between channel members.
