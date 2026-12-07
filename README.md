TalkBridge AI

Cloudflare Pages + Pages Functions + Groq.

FEATURES
- Fast live captions with browser SpeechRecognition interim results (Chrome/Edge support varies)
- Browser-fast speech mode: English partial captions appear as recognition service returns them; final phrases are sent to Groq Qwen for streamed Chinese translation
- Accuracy-priority fallback: Groq Whisper Large V3 file transcription in 12-second chunks
- Chinese-to-English phrase assistant always visible beside the live transcript (bottom dock on mobile), with General American IPA vocabulary
- Optional AI reply suggestions during calls (checkbox opt-in; disabled by default; uses additional model requests)
- End-of-call structured summaries
- Eight scenarios: medical, daily/customer support, meetings, interview, travel/appointments, English study, market sales, technical service
- TXT export and print-to-PDF

MODELS
- Whisper fallback: whisper-large-v3 (higher published transcription accuracy than Turbo)
- Translation/phrases/summaries: qwen/qwen3.8-27b
- Fast browser mode uses the browser's speech-recognition service for live captions; only recognized text is sent to Groq for the Chinese translation.

DEPLOY
- Cloudflare Pages project connected to this repo; production branch main.
- Framework preset None; build command exit 0; output directory .
- Functions live in functions/api/[[route]].js.

CLOUDFLARE ENCRYPTED SECRETS
- GROQ_API_KEY: Groq API key
- APP_PASSWORD: shared site login password (use a strong 16+ character value)
Set as encrypted Production secrets. Never commit either secret to GitHub or HTML.
All users share the same Groq account quota. Share the pages.dev URL and site password only with trusted users.

LATENCY
- Fast mode uses browser SpeechRecognition with continuous=true and interimResults=true. Partial English captions can appear before the phrase is finalized. Chinese translation starts when the browser finalizes a phrase; it is returned as a streaming response so Chinese text appears progressively.
- Browser speech recognition is not supported by all browsers and may rely on a remote browser-vendor recognition service. This mode can be faster but recognition accuracy and latency vary by browser, operating system, accent, noise, and network.
- Whisper mode sends about 12-second audio chunks to Groq and waits for file transcription. It is more consistent but has higher latency. It is not true streaming.

PRIVACY
- Fast browser mode: some browsers use server-based speech recognition and send microphone audio to the browser vendor's speech service. See MDN Web Speech API documentation.
- Whisper mode: microphone audio chunks are sent to Groq for transcription.
- Both modes send recognized English text to Groq Qwen for translation and/or summary.
- No server-side audio/transcript database. Transcript remains in the open page and is cleared on refresh; export before closing.
- Inform participants and obtain consent where required. This app cannot directly capture a cellular phone's internal audio; use a second phone speakerphone close to the computer microphone.
- No reliable automatic speaker diarization; select speaker labels manually.
- AI outputs are notes, not medical, legal, financial, or engineering advice. Verify dates, amounts, models, measurements and safety procedures.

API ROUTES
GET /api/health
GET|POST /api/auth
POST /api/transcribe
POST /api/translate (streamed response)
POST /api/phrase
POST /api/summary
POST /api/reply (opt-in live response suggestions)
