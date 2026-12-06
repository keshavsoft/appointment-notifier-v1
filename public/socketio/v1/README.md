# CareCall Socket.IO Channel Lab V1

## Run
From the project root:

```bash
npm start
```

Open:

```text
http://localhost:3001/socketio/v1/
```

Open Display and Doctor in separate browser tabs.

## First message test

1. In the Display tab, click **Init Display**.
2. Copy the `oid` from the `display.ready` response.
3. In the Doctor tab, click **Init Doctor**.
4. Paste the Display `oid` into the Display OID field. Keep Channel ID as `1`.
5. Click **Join Channel**.
6. Return to Display and confirm the `display.channel.ready` event.
7. In Doctor, click **Send to Display**.
8. Confirm `channel.message` appears in the Display communication log and `channel.message.result` appears in Doctor.

## Protocol

- `display.init` registers a Display connection.
- `doctor.init` without channel details registers a Doctor connection.
- `doctor.init` with `oid` and `channelId` assigns that channel to the selected Display and joins both sockets to the Socket.IO room `channel:<channelId>`.
- `channel.message` is delivered to the other socket in that room.
- The sender receives `channel.message.result`.

This is the first channel-delivery milestone: one Display, one Doctor, one channel, one JSON message. It does not yet implement channel authorization policies, multiple subscriptions per Doctor, persistence, or reconnect recovery.

## Tests

```bash
npm run test:socketio:v2
```
