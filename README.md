# Muzan Interview Coder

A powerful tool designed to help solve coding problems by capturing screenshots and utilizing AI for analysis — plus live listening for spoken interview questions.

## Setup

1. Install dependencies with `npm install`, then launch with `npm start`.
2. On first launch, choose OpenAI, Anthropic, or OpenRouter, enter a model ID and your API key, then save.
3. Use **API key settings** in the bottom-left corner to change providers, models, or keys later. Each provider keeps its own saved key; leave the key field blank to reuse it. Changing it stops live listening and clears the pending transcript.

Provider keys and settings are encrypted with Electron's OS-backed `safeStorage` and saved in the app's user-data directory as `api-key.enc`. Keys are never loaded from `config.json`. If secure storage is unavailable, saving is disabled. API usage is billed by the selected provider. Saving checks required fields; authentication and model access are checked when making requests. Existing OpenAI-only saved keys are loaded automatically.

Screenshot answers work with all three providers when the selected model supports images. Model IDs are editable, including OpenRouter IDs such as `openai/gpt-4o-mini`.

**Live transcription still uses OpenAI.** Save an OpenAI key first to enable listening, then select any answer provider. Anthropic and OpenRouter keys are never sent to OpenAI. Without an OpenAI key, screenshot answers still work; listening prompts you to configure one.

`config.json` is optional and only controls model preferences:

```json
{
  "model": "gpt-4o-mini",
  "sttModel": "gpt-4o-mini-transcribe"
}
```

These are also the defaults when no config file exists.


> Running from a VS Code terminal? If the app exits immediately, VS Code may have set `ELECTRON_RUN_AS_NODE=1`; run `env -u ELECTRON_RUN_AS_NODE npm start`.

### Optional settings

| Key | Default | What it does |
| --- | --- | --- |
| `model` | `gpt-4o-mini` | Chat model used for answers. |
| `reasoningEffort` | `"low"` | Sent only for reasoning models (`gpt-5*`, `o*`). Lower = faster. Use `"minimal"` for the fastest answers, or `null` to not send it. |
| `maxTokens` | `16000` for reasoning models, else `5000` | Output budget. Reasoning tokens count toward this. |
| `sttModel` | `gpt-4o-mini-transcribe` | Live speech-to-text model. |
| `language` | `en` | Spoken language for transcription. |
| `echoCancellation` | `false` | Mic echo cancellation. Leave off if the interviewer's voice comes through your speakers, since echo cancellation can filter it out. |
| `historyTurns` | `3` | How many previous Q&A turns are sent, so follow-ups ("now make it O(n)") have context. `0` disables. |
| `transcriptWindowSeconds` | `90` | How much recent speech is kept for the next answer. |
| `screenshotMaxWidth` | `1920` | Screenshots are downscaled to this width and sent as JPEG. |
| `screenshotJpegQuality` | `80` | JPEG quality (1–100). |
| `shortcuts` | see below | Override any shortcut, e.g. `{ "shortcuts": { "screenshot": "Alt+Shift+S" } }`. Set one to `null` to disable it. |

## Usage

### With the overlay focused

Press **?** to expand the shortcut list in the banner. Press **?** again or **Esc** to collapse it. These keys stay out of text fields and settings.

| Key | Action |
| --- | --- |
| Space | Start listening, then stop and answer on the next tap |
| S | Solve a screenshot or finish queued shots using images only |
| A | Add a screenshot without answering |
| Enter | Answer with queued images and speech, keeping the mic on if active |
| Esc | Collapse the list, cancel an answer, discard active speech, or remove the last queued image, in that order |
| Shift + R | Reset conversation and captures |
| ↑ / ↓ | Scroll the answer |
| Shift + arrows | Move the window |
| H | Hide the overlay. Use the global show shortcut to bring it back |

### Global shortcuts

These also work from other apps. Use **Cmd** on macOS and **Ctrl** on Windows/Linux. The `shortcuts` config controls these global bindings.

#### Live listening (spoken questions)
- With the overlay focused, tap **Space** to listen. Tap **Space** again to stop and get an answer, including any queued screenshots. Repeat for follow-ups. Space keeps its usual behavior in settings and on buttons.
- From another app, use **Cmd/Ctrl+Shift+V** (`listen`) for the same start and stop-and-answer action.
- **Cmd/Ctrl+Shift+Enter** (`answer`): Answer now using the recent transcript plus any screenshots you captured. If someone is mid-sentence, it waits briefly for that last bit to finish transcribing. Press it again after an answer to ask a follow-up.

#### Capture & process (on-screen / code)
- **Cmd/Ctrl+Shift+S** (`screenshot`): Take a screenshot and solve from images only (or finalize Multi-mode as image-only).
- **Cmd/Ctrl+Shift+A** (`multi`): Capture into **Multi-mode** without solving. Then use **Answer** to include spoken context, or **S** for image-only.

#### Reading the answer
Answers stream in as they're generated, with syntax highlighting and a **Copy** button on each code block.
- **Cmd/Ctrl+Shift+J / K** (`scrollDown` / `scrollUp`): Scroll the answer.
- **Cmd/Ctrl+Shift+Arrow keys**: Move the window (hold to move continuously).

#### Application control
- **Cmd/Ctrl+Shift+R** (`reset`): Cancel an in-progress answer and clear screenshots, transcript, conversation history and results. The listen session stays on.
- **Cmd/Ctrl+Shift+W** (`toggleWindow`): Hide/show the window.
- **Cmd/Ctrl+Shift+Q** (`quit`): Quit.

If a shortcut is already taken by another app, the banner tells you which one; remap it under `shortcuts` in `config.json`.

## How it works
1. Launch the app using `npm start`.
2. Focus the overlay and tap **Space** to listen.
3. Tap **Space** again to stop and answer.
4. For on-screen problems or code to troubleshoot: press **S** for an image-only answer. To combine speech and screen, capture with **A**, then press **Enter**.
5. The answer streams into the overlay window.

## Install

**macOS** — paste into Terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ivoreda/muzan-interview-coder/main/install.sh | bash
```

It downloads the latest release for your Mac (Apple Silicon or Intel), installs it into `/Applications` and opens it. Installing this way avoids the "unidentified developer" block, because the app isn't notarized by Apple. On first launch, allow Microphone, Screen Recording and Accessibility (System Settings → Privacy & Security). After an update, macOS may ask again, and may ask to let the app use its "Safe Storage" keychain item — choose **Always Allow**.

**Windows** — download `muzan-interview-coder-windows-setup.exe` from the [latest release](https://github.com/ivoreda/muzan-interview-coder/releases/latest) and run it. SmartScreen will warn because it is unsigned: **More info → Run anyway**.

## Packaging and releasing
Installers are built with electron-builder into `dist/`:

```bash
npm run dist:mac   # muzan-interview-coder-mac-{arm64,x64}.{dmg,zip}
npm run dist:win   # muzan-interview-coder-windows-setup.exe
npm run dist       # both
npm run release    # build both, then upload to the GitHub release v<package.json version>
```

To ship an update: bump `version` in `package.json`, run `npm run release`. `install.sh` always fetches the newest release, so the install command never changes. The release step needs the GitHub CLI (`gh auth login`) with write access to the repo.

The macOS app is ad-hoc signed (no Apple Developer ID). `config.json` is **never bundled** (it can hold an API key); in an installed app, put an optional `config.json` in the user-data folder instead:
- macOS: `~/Library/Application Support/Muzan Interview Coder/config.json`
- Windows: `%APPDATA%\Muzan Interview Coder\config.json`

## Security notes
The overlay renders model output as HTML, and that output can echo text from screenshots. So the renderer runs sandboxed with context isolation (no Node access), output is sanitized with DOMPurify, and a Content-Security-Policy blocks remote scripts and images. Libraries are bundled from `node_modules`, not loaded from a CDN.
