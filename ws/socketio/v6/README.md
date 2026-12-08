# Socket.IO V6

V6 is the backend for V12 and is mounted at `/socket.io/v6`. Existing V1–V11 clients remain on `/socket.io` (V4).

- Allocates a persistent Channel ID when a Display registers.
- Assigns one to legacy Display records with a null Channel ID on reconnect.
- Supports Doctor joining by Display OID (QR) or Channel ID (manual entry).
- Returns the resolved Display OID in `doctor.channel.ready`.
- Preserves Channel ID when a Display detaches its Doctor.
- Uses `data/displays-v12.json`, seeded once from `data/displays.json` when the V12 store is first created.

Run tests: `npm run test:socketio:v6`.
