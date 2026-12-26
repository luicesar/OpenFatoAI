# Changelog

All notable changes are documented here. Format based on [Keep a Changelog](https://keepachangelog.com/), versioning follows [SemVer](https://semver.org/).

## [Unreleased]

## [0.1.3] - 2026-12-26

### Added
- Transcriptions: **Fix text** button. After you press Stop, the active AI corrects misheard words, spelling and punctuation directly in the transcript, keeping the lines and speakers. **Undo fix** restores the original. Only the text is sent to the AI provider, never the audio.
- Transcriptions: Copy button on the transcript card.
- Transcriptions: AI Meeting Assistant button.
- Transcriptions: A− / A+ buttons to change the font size of the AI panel.
- OpenCode Go: `claude-haiku-5-5` is available and is now the default model.

### Fixed
- Transcriptions: Save is only enabled after a successful AI summary, so an error message can no longer be saved as if it were the summary. Home: Save is hidden while a new AI request runs.
- AI summaries: a response with no text (e.g. a reasoning model that spent every token thinking) now shows a clear message instead of the raw JSON, and Save stays disabled. OpenCode Go token limit raised from 4096 to 16384 so long summaries are no longer left empty.

## [0.1.2] - 2026-11-04

### Added
- Settings → Transcription model: new **Precise** profile using NVIDIA Parakeet TDT v3 (int8, ~650 MB) through `sherpa-onnx-node`. In our Portuguese tests it made about a third fewer word errors than Whisper small and ran several times faster. The model is downloaded on first use.

## [0.1.1] - 2026-11-04

### Fixed
- Transcriptions: clicking Clear during a recording no longer leaves Save disabled after generating the summary.

### Added
- Settings → Transcription model: choose between Fast (whisper-base, ~77 MB) and Balanced (whisper-small, ~249 MB, better accuracy). Balanced is the default; models are cached in the user data folder.
- "Buy me a coffee" link in the sidebar footer and in Settings → About (opens the default browser).
- New AI source: OpenCode Go (Kimi, DeepSeek, GLM) via its OpenAI-compatible endpoint.
- The app now runs fully local: no account, login, plans or payments. It opens straight into the app and uses your own API keys.
- Optional backend (.NET 8 + PostgreSQL) with no accounts: stores meetings per anonymous installation (`/api/meetings`).
- Docker stack (PostgreSQL 16 + API, optional Caddy HTTPS profile) to self-host the optional backend.

### Changed
- Local Whisper now runs in a child process (Electron in Node mode) on `@huggingface/transformers`: larger models crashed the previous in-process worker.

### Removed
- Login, registration, plans/Stripe checkout, support tickets, summary e-mail, LGPD consent, the Translation page and the Kokoro/LibreTranslate integration (they depended on a hosted backend).
- Daily usage limits; the dependencies `axios`, `nodemailer`, `node-machine-id` and `@openrouter/sdk`.

### Changed
- Update check now uses GitHub Releases instead of a project server (opt out with `checkForUpdates: false`).
- Project prepared for open source under AGPL-3.0 and renamed from Fato AI to OpenFatoAI.
- User data now lives in `~/.config/openfatoai` (Linux) / the equivalent app-data folder. On first run, data from the old `fato-ia` folder is copied automatically. Saved API keys may need to be re-entered, because the OS keychain entry is tied to the app name.

## [0.1.0]

Initial private releases (Linux, Windows, macOS): audio/screen capture with OCR, local Whisper transcription, multi-provider AI (Gemini, OpenAI, Anthropic), local meeting history.
