# Local TTS Server Setup

This directory contains a simple Python server to run local TTS models (specifically Suno Bark Small) compatible with the 11TTS Raycast extension.

## Prerequisites

- Python 3.8 or higher
- (Optional) NVIDIA GPU with CUDA for faster generation

## Installation

1.  **Create a virtual environment** (recommended):
    ```bash
    python3 -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    ```

2.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

## Running the Server

### Option 1: Suno Bark (Default)
```bash
python server.py
```
*   **Model**: `suno/bark-small`
*   **Hardware**: CPU or GPU (CUDA)
*   **First Run**: Downloads ~2GB model.

### Option 2: Coqui XTTS v2
**Prerequisite**: You need a reference audio file named `reference.wav` in this folder for voice cloning.
```bash
python server_xtts.py
```
*   **Model**: `coqui/XTTS-v2`
*   **Hardware**: GPU recommended (slow on CPU).
*   **First Run**: Downloads model.

### Option 3: Chatterbox (Resemble AI)
*Note: Requires manual installation of `chatterbox-tts`.*
```bash
pip install chatterbox-tts
python server_chatterbox.py
```

## Configuring Raycast Extension

1.  Open Raycast Settings for 11TTS.
2.  Set **Provider** to `Local (PyTorch)`.
3.  Set **Local Server URL** to `http://localhost:8000/tts`.
4.  Run **Speak Selected Text**.
