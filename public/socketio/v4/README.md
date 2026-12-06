# CareCall Socket.IO Lab V4

A small end-to-end channel communication experiment.

## Run

From the project root:

```bash
npm install
npm start
```

Open:

- `http://localhost:3001/socketio/v4/` — overview
- `http://localhost:3001/socketio/v4/display.html` — receiving Display
- `http://localhost:3001/socketio/v4/doctor.html` — sending Doctor

Open Display and Doctor in separate tabs or browsers.

## Try the message journey

1. On Display, click **Initialize Display**.
2. Click **Copy Doctor setup**.
3. On Doctor, click **Initialize Doctor**.
4. Paste the copied JSON and click **Join channel**.
5. Send the sample JSON using **Send to Display**.
6. Confirm that the message appears on Display.

## Message protocol

- `display.init` — initialize a receiving Display.
- `doctor.init` — initialize a sending Doctor.
- `doctor.channel.join` — ask the server to create a channel for the Display and join the Doctor.
- `channel.message` — send JSON data to the joined channel.
- `channel.message.result` — confirmation returned to the sender.

## Backend story

- `registry.js` remembers active connections.
- `channels/registry.js` remembers channels and their members.
- `createChannel.js` creates a channel for a Display.
- `joinChannel.js` adds a Doctor to that channel.
- `findChannelMembers.js` finds the recipients.
- `transmitChannelMessage.js` forwards the payload to every other member.

This version intentionally keeps the first channel flow small. It does not yet implement shared multi-Doctor channels, authentication, persistence, or production authorization.
