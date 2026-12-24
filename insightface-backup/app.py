# ShadiSnap AI — Backup Engine: InsightFace ArcFace 512-d (₹0/mo Forever!)
# Deploy free on Hugging Face Spaces (Docker) or run locally on Windows PC:
#   pip install -r requirements.txt
#   uvicorn app:app --host 0.0.0.0 --port 7860

import io
import base64
import numpy as np
from PIL import Image
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from insightface.app import FaceAnalysis

app = FastAPI(title="ShadiSnap InsightFace 512-d Backup Engine")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

face_app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
face_app.prepare(ctx_id=0, det_size=(640, 640))


class ImagePayload(BaseModel):
    image_base64: str


def decode_image(b64: str) -> np.ndarray:
    if "base64," in b64:
        b64 = b64.split("base64,", 1)[1]
    raw = base64.b64decode(b64)
    img = Image.open(io.BytesIO(raw)).convert("RGB")
    return np.array(img)[:, :, ::-1]  # BGR for InsightFace


@app.get("/health")
def health():
    return {"ok": True, "engine": "insightface-buffalo_l-512d"}


@app.post("/extract-all")
def extract_all(payload: ImagePayload):
    try:
        bgr = decode_image(payload.image_base64)
        faces = face_app.get(bgr)
        embeddings = [f.normed_embedding.tolist() for f in faces if f.det_score >= 0.45]
        return {"ok": True, "faceCount": len(embeddings), "embeddings": embeddings}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/extract-selfie")
def extract_selfie(payload: ImagePayload):
    try:
        bgr = decode_image(payload.image_base64)
        faces = face_app.get(bgr)
        if not faces:
            return {"ok": False, "error": "No clear face detected in selfie."}
        largest = max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))
        return {"ok": True, "embedding": largest.normed_embedding.tolist()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
