TalkBridge AI

Cloudflare Pages + Pages Functions + Groq.

Features:
- English speech recognition with whisper-large-v3
- Simplified Chinese translation, phrase coaching, IPA vocabulary and call summaries with qwen/qwen3.8-27b
- Eight scenarios: medical, daily/customer service, meetings, interview, travel/appointments, English study, market sales, technical support
- TXT export and browser print-to-PDF
- Audio and transcript are not written to a server-side database; transcript lives in the active browser tab

DEPLOY TO CLOUDFLARE PAGES:
1. Cloudflare Dashboard > Workers & Pages > Create application > Pages > Connect to Git.
2. Authorize the Cloudflare Workers & Pages GitHub App to access Hanwakaka/talkbridge-web.
3. Select repository Hanwakaka/talkbridge-web and production branch main.
4. Framework preset: None. Build command: exit 0. Build output directory: . (dot, repository root).
5. Start deployment. Pages Functions in the functions/ folder are deployed automatically.

CONFIGURE ENCRYPTED SECRETS:
In the Pages project: Settings > Variables and Secrets > Add > Secret (Encrypt).
- GROQ_API_KEY: create at https://console.groq.com/keys
- APP_PASSWORD: choose a strong shared access password (16+ characters recommended)
Add for Production. Add for Preview only if you intend to share preview URLs. Save and redeploy if prompted.
Never put these values in GitHub or in index.html.

ACCESS:
Share the Pages URL and APP_PASSWORD only with intended users. The site uses one shared passphrase; all signed-in users share the same Groq organization's quota. This is not per-user authentication. Do not distribute publicly without additional rate-limiting and individual authentication.

MODELS AND FREE QUOTAS:
- Speech: whisper-large-v3
- Chat: qwen/qwen3.8-27b
Groq free-plan limits published at https://console.groq.com/docs/rate-limits include (subject to account and policy changes): Qwen 30 requests/minute, 1,000/day, 8,000 tokens/minute, 200,000 tokens/day; Whisper Large V3 20 requests/minute, 2,000/day, 7,200 audio seconds/hour, 28,800 audio seconds/day. Check your account's Limits page. Stay on the Free tier; do not upgrade to Developer if you do not want pay-as-you-go billing. Groq model pages publish Developer-tier prices separately.

PRIVACY AND LIMITATIONS:
- Microphone permission requires HTTPS. The browser captures audio from its microphone; it cannot read the internal audio stream of a cellular call. Use a second phone on speakerphone near the computer microphone.
- Audio chunks are sent to Groq for transcription; transcript text is sent to Groq for translation/summary. The app does not store recordings or transcripts on the server. Refreshing the page clears the live transcript; export before closing.
- Participants should be told and consent where required. For medical/business confidential calls, review Groq's current data handling terms and your organization's policies before using.
- There is no automatic speaker diarization. Select the speaker label manually before a segment.
- The app processes about 12-second chunks; this is near-real-time rather than zero-latency simultaneous interpretation.
- AI summaries are notes, not medical, legal, financial, or engineering advice. Check dates, numbers, device model numbers, measurements, pricing and safety instructions.

API ROUTES:
GET /api/health
GET|POST /api/auth
POST /api/transcribe
POST /api/phrase
POST /api/summary
