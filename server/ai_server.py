import uvicorn
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import torch
from ai_extractor import HandwritingExtractor
from ai_synthesis import AIHandwritingSynthesizer

app = FastAPI(title="AI Handwriting Clone Server", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

extractor = HandwritingExtractor()
synthesizer = AIHandwritingSynthesizer()

class SynthesizeRequest(BaseModel):
    text: str
    style_metrics: dict = {}
    primary_glyphs: dict = {}
    color_hex: str = "#000000"

@app.get("/api/clone/status")
def get_status():
    cuda_avail = torch.cuda.is_available()
    device_name = torch.cuda.get_device_name(0) if cuda_avail else "Intel Core i7-13620H (CPU)"
    return {
        "status": "ready",
        "service": "AI Handwriting Clone Pipeline",
        "gpu_available": cuda_avail,
        "device": device_name,
        "supported_formats": [".pdf", ".jpg", ".jpeg", ".png"],
    }

@app.post("/api/clone/extract")
async def extract_handwriting(
    file: UploadFile = File(...),
    options: str = Form("{}"),
    referenceText: str = Form("")
):
    try:
        file_bytes = await file.read()
        opts = json.loads(options) if options else {}
        result = extractor.process_document(file_bytes, file.filename, opts, referenceText)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/clone/synthesize")
def synthesize_handwriting(req: SynthesizeRequest):
    try:
        words = synthesizer.synthesize_sentence(
            req.text,
            req.style_metrics,
            req.primary_glyphs,
            req.color_hex
        )
        return {
            "success": True,
            "text": req.text,
            "words": words,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=3002)
