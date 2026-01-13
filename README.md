# 11TTS - Text-to-Speech for Raycast

A powerful Raycast extension that converts any selected text to natural-sounding speech using multiple TTS providers.

## Features

- **Multi-Provider Support** - Choose from ElevenLabs, OpenAI, PlayAI, or run locally
- **Instant Voice** - Select any text and hear it spoken with a keyboard shortcut
- **Smart Chunking** - Automatically splits long texts for seamless playback
- **Audio Controls** - Play, pause, resume, stop, skip forward/backward
- **Usage Tracking** - Monitor your API credits directly in Raycast
- **Local Option** - Run TTS on your machine with no API costs

## Installation

### From Raycast Store (Recommended)

1. Open Raycast
2. Search for "11TTS"
3. Click Install

### Manual Installation (Development)

```bash
# Clone the repository
git clone https://github.com/TerryBerk/11tts.git
cd 11tts

# Install dependencies
npm install

# Run in development mode
npm run dev
```

## Quick Start

1. **Open Raycast Settings** → Extensions → 11TTS
2. **Select a Provider** (ElevenLabs, OpenAI, PlayAI, or Local)
3. **Enter your API Key** for the chosen provider
4. **Assign a hotkey** to "Speak Selected Text" (e.g., `⌥ + S`)
5. **Select any text** and press your hotkey!

## Commands

| Command | Description |
|---------|-------------|
| **Speak Selected Text** | Converts currently selected text to speech |
| **Speak Clipboard** | Reads content from clipboard |
| **Check Credits** | Shows remaining API credits/usage |
| **Audio Player** | Advanced playback controls (disabled by default) |

## Provider Setup

### ElevenLabs (Default)

1. Create account at [elevenlabs.io](https://elevenlabs.io)
2. Go to Profile → API Keys
3. Copy your API key
4. Paste in extension settings

**Settings:**
- **Voice** - Choose from 11 preset voices or use custom Voice ID
- **Model** - Multilingual v2 (default), Turbo v2, Turbo v2.5, Monolingual v1
- **Stability** - Voice consistency (0.0-1.0)
- **Similarity Boost** - Voice clarity (0.0-1.0)

### OpenAI

1. Create account at [platform.openai.com](https://platform.openai.com)
2. Go to API Keys → Create new key
3. Paste in extension settings

**Settings:**
- **Voice** - Alloy, Echo, Fable, Onyx, Nova, Shimmer
- **Model** - TTS-1 (faster) or TTS-1 HD (higher quality)

### PlayAI (Play.ht)

1. Create account at [play.ht](https://play.ht)
2. Go to Settings → API Access
3. Copy API Key and User ID
4. Paste both in extension settings

**Settings:**
- **Voice ID** - Voice identifier from PlayAI library

### Local (PyTorch)

Run TTS models on your machine - no API costs, complete privacy.

See [Local Server Setup](#local-server-setup) below.

## Local Server Setup

The extension includes a Python server for running local TTS models.

### Prerequisites

- Python 3.8+
- (Optional) NVIDIA GPU with CUDA for faster generation

### Installation

```bash
cd local-server

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Available Models

#### Suno Bark (Default)
```bash
python server.py
```
- Best for general use
- CPU or GPU
- Downloads ~2GB on first run

#### Coqui XTTS v2
```bash
python server_xtts.py
```
- Voice cloning capable
- Requires `reference.wav` for cloning
- GPU recommended

#### Chatterbox (Resemble AI)
```bash
pip install chatterbox-tts
python server_chatterbox.py
```

### Configure Extension

1. Set **Provider** to `Local (PyTorch)`
2. Set **Local Server URL** to `http://localhost:8000/tts`
3. Start the server before using

## Keyboard Shortcuts

Assign these in Raycast Settings → Extensions → 11TTS:

| Action | Suggested Hotkey |
|--------|------------------|
| Speak Selected Text | `⌥ + S` |
| Speak Clipboard | `⌥ + ⇧ + S` |
| Check Credits | `⌥ + C` |

### Audio Player Controls

When using the Audio Player command:
- `Space` - Play/Pause
- `↑/↓` - Navigate chunks
- `→` - Next chunk
- `←` - Previous chunk
- `⌘ + .` - Stop playback

## How It Works

1. **Text Extraction** - Gets selected text via Raycast API (with clipboard fallback)
2. **Chunking** - Splits text into 2500-character chunks at sentence boundaries
3. **Parallel Processing** - Sends up to 3 concurrent API requests
4. **Sequential Playback** - Plays audio chunks in order as they arrive
5. **Cleanup** - Removes temporary audio files

## Troubleshooting

### "No text selected"
- Ensure you have text selected before triggering the command
- Some apps may not expose selected text; try copying to clipboard first

### "API Key required"
- Open Raycast Settings → Extensions → 11TTS
- Enter API key for your chosen provider

### Audio not playing
- Check if `afplay` is available (macOS system utility)
- Verify your provider settings are correct
- Check API credits with "Check Credits" command

### Local server not responding
- Ensure server is running: `python server.py`
- Check URL in settings: `http://localhost:8000/tts`
- Verify firewall isn't blocking localhost

## Requirements

- macOS or Windows
- Raycast installed
- API key for your chosen provider (or Python for local)

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

**TerryBerk** - [GitHub](https://github.com/TerryBerk)

---

Made with Raycast Extension API
