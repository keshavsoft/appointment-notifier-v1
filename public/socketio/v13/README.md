# Socket.IO Frontend V13

V13 is an isolated copy of V12 and uses the V7 Socket.IO endpoint (`/socket.io/v7`). V12 remains unchanged.

Doctor and Display each retain the established frontend discipline:

- `js/addListeners/bindings.json` declares DOM event-to-action bindings.
- `js/addListeners/actions.js` contains the listener action functions.
- `js/addListeners/index.js` wires the bindings.
- `js/business`, `js/dom`, `js/socket`, `js/state`, and `js/storage` keep their separate responsibilities.

The Doctor stylesheet includes compact-height and narrow-screen adjustments to reduce scrolling on mobile devices.
