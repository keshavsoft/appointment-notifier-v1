# CareCall Socket.IO V11

V11 is an isolated copy of the Raspberry Pi-compatible V10 workflow. It does not modify V1–V10 or the original TV page.

## Main change: horizontal Display registration panel

The Display registration modal is now a responsive two-column layout on landscape/desktop screens:

- **Left:** registration title and description, QR code, Display HUID, UUID, channel status, and fallback invite URL.
- **Right:** Copy URL, Open Doctor, Copy UUID, Copy JSON, Switch Channel, Detach Channel, Retire & New ID, and Close controls.

On narrow/mobile screens, the layout stacks vertically. On short landscape screens, QR size and button heights reduce so the panel remains usable. The modal can scroll if the viewport is exceptionally small.

All existing element IDs used by V10 JavaScript are preserved. The Socket.IO protocol, audio architecture, channel operations, local event-binding helper, and browser-storage behavior are inherited unchanged from the Pi-compatible V10 baseline.

## URLs

- Suite: `/socketio/v11/`
- Waiting Display: `/socketio/v11/display/`
- Doctor Console: `/socketio/v11/doctor/`

V1–V10 and `public/tv/` remain unchanged.
