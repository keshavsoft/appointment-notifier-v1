# CareCall Socket.IO V10

V10 is an isolated copy of the V9 Display and Doctor workflow. It retains the V9 Socket.IO message contract, display identity, channel management, and UI while changing the Display audio implementation.

## Audio architecture

The Display audio flow follows the original `public/tv/index.html` implementation:

1. A `channel.message` event reaches `display/js/socket/handlers/channelMessage.js`.
2. The handler calls `playTokenAudio()` for the received token.
3. `playTokenAudio()` selects `/audio/te/NN.wav` for tokens 1–10 or `/audio/te/N.mp3` for tokens 11–99.
4. `playSequence()` lazily creates the AudioContext, resumes it when suspended, fetches and decodes the audio, and caches decoded buffers for subsequent announcements.
5. An HTML `<audio>` element is available as the fallback when Web Audio is unavailable or closed.

The Display entry point does not register a `pointerdown` listener to initialize audio. Audio initialization is invoked from the announcement path itself. The Voice button can also initialize the audio context when manually used.

## URLs

- Suite: `/socketio/v10/`
- Waiting Display: `/socketio/v10/display/`
- Doctor Console: `/socketio/v10/doctor/`

V1–V9 and the original `/tv/` page are unchanged.
