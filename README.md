TalkBridge AI

Cloudflare Pages + Pages Functions + Groq.
Features: English transcription (whisper-large-v3), Simplified Chinese translation and summaries (qwen/qwen3.8-27b), Chinese-to-English phrase coaching with General American IPA, eight scenario templates including sales and technical support, TXT export and print-to-PDF.

DEPLOY: Cloudflare Dashboard > Workers & Pages > Create > Pages > Connect to Git > select Hanwakaka/talkbridge-web. Branch main. Framework preset None. Build command blank. Build output directory /.

SECRETS: Pages project > Settings > Variables and Secrets > add encrypted Secrets GROQ_API_KEY (from console.groq.com/keys) and APP_PASSWORD (a strong shared site password, 16+ chars). Do not commit keys to GitHub. All visitors share the same Groq quota. Share URL/password only with approved users.

PRIVACY: Audio segments are sent to Groq Whisper; text is sent to Groq Qwen. No server-side transcript/audio database. Browser refresh clears the transcript; export first. Obtain participant consent. For cellular calls, use a second phone on speaker near the computer mic. No automatic speaker diarization. 12-second chunks mean near-real-time, not zero-latency. AI outputs are not medical/legal/financial/engineering advice.
