# Socket.IO Backend V7

V7 is an isolated server version derived from the working V6 protocol and persistence behavior. V6 is not modified. V13 frontend connects to `/socket.io/v7`.

## Responsibilities

- `core/`: message dispatch and transport orchestration.
- `displays/`: Display registration, channel lifecycle, switching, retirement.
- `doctors/`: Doctor registration and channel joining.
- `channels/`: channel membership and message transmission.
- `connections/`: live connection registry and disconnect lifecycle.
- `protocol/`: stable message type vocabulary.
- `storage/`: persistent Display identity and Channel ID storage.
- `security/`: reserved boundary for future authentication and authorization; no security policy is implied yet.
- `monitoring/`: dashboard snapshots and operational visibility.
- `messages/`, `registry.js`, `handlers/`, `utils/`: isolated V6-derived protocol implementation modules retained inside V7 for behavior parity while the domain API is made explicit.

This is an organizational V7 foundation, not a claim of multi-process scalability. The current JSON persistence and in-memory registries remain single-process; shared storage and a Socket.IO adapter will be needed for horizontal scaling.
