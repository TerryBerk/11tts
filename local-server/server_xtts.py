from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from TTS.api import TTS
import torch
import io
import time
from fastapi.responses import Response
import numpy as np
import scipy.io.wavfile

app = FastAPI()

# Load model (Coqui XTTS v2)
print("Loading Coqui XTTS v2 model...")
# This will download the model on first run
device = "cuda" if torch.cuda.is_available() else "cpu"
tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
print(f"Model loaded on {device}")

class TTSRequest(BaseModel):
    text: str
    speaker_wav: str = "reference.wav" # Path to reference audio for cloning
    language: str = "en"

@app.post("/tts")
async def text_to_speech(request: TTSRequest):
    try:
        start_time = time.time()
        print(f"Generating audio for: {request.text}")
        
        # Generate audio to file (XTTS API usually writes to file)
        output_path = "output.wav"
        
        # Note: XTTS requires a speaker reference file. 
        # For this demo, we assume 'reference.wav' exists in the current directory.
        # If not, we might need to use a default speaker if available or ask user to provide one.
        # XTTS v2 usually needs a speaker_wav.
        
        # Check if reference.wav exists, if not create a dummy one or fail gracefully
        import os
        if not os.path.exists(request.speaker_wav):
             # Fallback to a known speaker if possible or error
             # For simplicity, let's assume the user puts a 'reference.wav' in the folder
             print(f"Warning: {request.speaker_wav} not found. Please place a reference wav file in the folder.")
        
        tts.tts_to_file(
            text=request.text, 
            file_path=output_path,
            speaker_wav=request.speaker_wav,
            language=request.language
        )
        
        # Read the file back
        with open(output_path, "rb") as f:
            audio_data = f.read()
            
        elapsed_time = time.time() - start_time
        print(f"Generated audio size: {len(audio_data)} bytes in {elapsed_time:.2f} seconds")
        
        return Response(content=audio_data, media_type="audio/wav")

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
