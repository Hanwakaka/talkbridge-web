TalkBridge AI
Cloudflare Pages + Pages Functions + Groq.

FEATURES
- Browser SpeechRecognition fast captions and Whisper Large V3 accuracy mode
- Context-aware translation using up to eight recent bilingual segments
- Accent selector: US, UK, Australian and Indian English (browser locale; Whisper prompt hint)
- Local microphone test, input meter and heuristic background-noise alert
- Optional local call recording with WebM/MP4 export; its checkbox is shown beside the main start/stop controls. Off by default; never uploaded by TalkBridge
- Translation latency display, automatic browser recognition reconnect and low-latency mode
- Chinese-to-English phrase assistant with General American IPA
- End-of-call summary plus sales follow-up report or automatically selected technical service report/checklist
- Searchable manually saved local bilingual call history with scene, date/time, summary and report
- Local usage estimates; optional Cloudflare KV server counters and abuse protection

MODELS
- Transcription: whisper-large-v3
- Translation/phrases/summaries/reports: qwen/qwen3.8-27b

DEPLOY
- Existing Cloudflare Pages project, production branch main. Keep this project and production URL.
- Framework None; build command exit 0; output directory .
- Functions: functions/api/[[route]].js

SECRETS
- GROQ_API_KEY and APP_PASSWORD are encrypted Production secrets; never commit them.

OPTIONAL KV
Create a Cloudflare KV namespace and bind it to existing Pages:
- Workers & Pages > talkbridge-web > Settings > Bindings > Add > KV namespace
- Variable name: USAGE_KV
- Select namespace for Production and redeploy.
Optional environment variables:
- DAILY_SESSION_CALL_LIMIT (default 120 AI API calls per login session per UTC day)
- DAILY_SESSION_AUDIO_SECONDS_LIMIT (default 10800 seconds per login session per UTC day)
- DAILY_GLOBAL_CALL_LIMIT (default 3000 AI API calls per site per UTC day)

Without KV, history and usage estimates stay in this browser. Server-side counters/limits and failed-login throttling are unavailable.
With KV, approximate per-session/global counters, audio duration, session call caps, per-minute throttling and hashed-IP failed-login throttling are enabled. KV is eventually consistent and provides basic abuse protection, not atomic financial quota enforcement. APP_PASSWORD is shared rather than separate user accounts; limits are per signed login session plus a shared site-wide cap.
The app does not know Groq credit balance or free-plan allowance. It only displays Groq rate-limit headers when the provider returns them.

AUDIO / PRIVACY
- Microphone test is analyzed locally and is not uploaded.
- Browser speech recognition may send microphone audio to the browser-vendor recognition service.
- Whisper mode sends recorded audio chunks to Groq; selected accent and recent context are prompt hints.
- Up to eight recent bilingual segments are sent to Groq with each translation.
- Translation latency is measured. Browser speech recognition duration is not reliably exposed, so no recognition-latency number is displayed.
- Auto-reconnect applies to browser SpeechRecognition; it cannot force recovery of unavailable browser-vendor services.
- Low-latency Whisper uses six-second chunks; normal mode uses twelve seconds. Short chunks can increase API requests.
- Noise warning is a local signal heuristic, not a calibrated dB SPL measurement.
- Call history is saved only on user action in browser localStorage; it is not uploaded or encrypted by this app.
- Audio recording is optional and off by default. In Whisper mode it reuses the existing microphone stream; in browser SpeechRecognition mode it requests a separate local microphone stream for MediaRecorder only when enabled. If recording is enabled but microphone or MediaRecorder fails, call startup is stopped and the error is shown instead of silently proceeding without a recording. Audio remains in page memory until downloaded or the page is refreshed; a before-unload warning helps prevent accidental loss. It is not sent to Groq or stored on the TalkBridge server.
- Obtain participant consent where required before recording. The audio remains local until exported; the app does not upload it. No server-side full transcript/audio database.
- Reports are documentation aids, not professional medical/legal/financial/engineering advice. Verify numbers, dates, equipment specifications and safety procedures.

API ROUTES
GET /api/health
GET|POST /api/auth
GET|POST /api/usage
POST /api/transcribe
POST /api/translate (SSE)
POST /api/phrase
POST /api/summary
POST /api/report
