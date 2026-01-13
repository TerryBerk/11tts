from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import AutoProcessor, BarkModel
import torch
import scipy.io.wavfile
import io
import time
from fastapi.responses import Response
import numpy as np

app = FastAPI()

# Load model (Suno Bark Small)
print("Loading Bark model...")
processor = AutoProcessor.from_pretrained("suno/bark-small")
model = BarkModel.from_pretrained("suno/bark-small")

# Move to GPU if available
device = "cuda" if torch.cuda.is_available() else "cpu"
if device == "cuda":
    model.to(device)
    print("Model loaded on GPU")
else:
    print("Model loaded on CPU (might be slow)")

class TTSRequest(BaseModel):
    text: str
    voice_preset: str = "v2/en_speaker_6" # Default voice

@app.post("/tts")
async def text_to_speech(request: TTSRequest):
    try:
        start_time = time.time()
        print(f"Generating audio for: {request.text}")
        
        inputs = processor(request.text, voice_preset=request.voice_preset)
        
        # Move inputs to device
        if device == "cuda":
            inputs = {k: v.to(device) for k, v in inputs.items()}

        # Generate audio
        # Suppress warnings by setting pad_token_id explicitly if needed, though processor usually handles it.
        audio_array = model.generate(**inputs, pad_token_id=10000) # 10000 is often EOS for Bark
        audio_array = audio_array.cpu().numpy().squeeze()

        # Convert to bytes
        sample_rate = model.generation_config.sample_rate
        
        # Normalize audio
        if np.max(np.abs(audio_array)) > 0:
            audio_array = audio_array / np.max(np.abs(audio_array))
        
        # Write to buffer
        buffer = io.BytesIO()
        scipy.io.wavfile.write(buffer, rate=sample_rate, data=audio_array)
        buffer.seek(0)
        
        audio_data = buffer.read()
        elapsed_time = time.time() - start_time
        print(f"Generated audio size: {len(audio_data)} bytes in {elapsed_time:.2f} seconds")
        
        # Save debug file
        with open("debug_output.wav", "wb") as f:
            f.write(audio_data)
        print("Saved debug_output.wav")
        
        return Response(content=audio_data, media_type="audio/wav")

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
