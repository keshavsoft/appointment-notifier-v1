# Hono + Socket.IO V8 / Lab V6

This version adds a browser test bench for the V8 backend. The previous Lab V5 remains unchanged and continues to use the V7 raw-WebSocket endpoint.

## Run

```bash
npm install
npm start
```

Open `http://localhost:3001/ws-lab/v6/`.

The browser loads the Socket.IO client from `/socket.io/socket.io.js`; it does not use the raw WebSocket endpoint.

## Manual test

1. Open Lab V6 in one browser tab and click **Init / Refresh Display**.
2. Confirm `display.ready` appears. Initially, `availableChannels` should be empty and `nextChannelId` should be `1` (assuming a fresh server process).
3. Open Lab V6 in another tab and click **Init Doctor**. Confirm `doctor.ready` appears.
4. In the Display tab, copy the **New channel** JSON. Paste it into the Doctor request editor and click **Send doctor.init**. Confirm `doctor.init.result` reports `connected: true`.
5. Return to Display and click **Init / Refresh Display**. Confirm the new channel appears in `availableChannels` and `nextChannelId` increments.
6. Open a second Doctor connection (another browser tab or a fresh session), initialize it, copy an existing-channel JSON from Display, and send it. Confirm it joins the existing channel.
7. Try an invalid OID or unavailable channel and confirm a `system.error` response.

## V8 message flow

- On Socket.IO connection, the Lab sends `display.init` or `doctor.init` with no channel fields.
- The server returns `display.ready` or `doctor.ready`.
- After `doctor.ready`, the Doctor sends `doctor.init` with `channelId`, optionally including the Display `oid` for the new-channel path.
- The server returns `doctor.init.result` or `system.error`.

This lab tests initialization and channel association only. It does not implement broadcasting or application message delivery between channel members.
