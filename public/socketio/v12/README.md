# CareCall Socket.IO V12

V12 supports QR pairing by Display OID and manual Doctor connection by persistent Channel ID. Each Display receives a Channel ID at registration. Legacy records with a null Channel ID receive one on their next V12 registration.

V12 connects to the isolated Socket.IO V6 path `/socket.io/v6`; older clients continue using V4 at `/socket.io`. The V6 store uses `data/displays-v12.json` and seeds itself from the existing `data/displays.json` on first use.
