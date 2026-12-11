import os
import shutil
import tempfile

import cv2
import easyocr
import fitz
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

reader = easyocr.Reader(["en"], gpu=False)


@app.get("/")
def home():
    return {"message": "AI OCR Scanner API Running"}


def extract_image_text(image, *, is_rgb=False):
    if image is None:
        raise HTTPException(status_code=400, detail="Unable to read image")

    if image.ndim == 2:
        gray = image
    else:
        color_conversion = cv2.COLOR_RGB2GRAY if is_rgb else cv2.COLOR_BGR2GRAY
        gray = cv2.cvtColor(image, color_conversion)

    height, width = gray.shape[:2]
    max_width = 1200
    if width > max_width:
        scale = max_width / width
        gray = cv2.resize(
            gray,
            None,
            fx=scale,
            fy=scale,
            interpolation=cv2.INTER_AREA,
        )

    gray = cv2.GaussianBlur(gray, (3, 3), 0)
    return "\n".join(reader.readtext(gray, detail=0, paragraph=False))


@app.post("/ocr")
def scan_document(file: UploadFile = File(...)):
    extension = os.path.splitext(file.filename or "")[1].lower()
    if extension not in {".jpg", ".jpeg", ".png", ".pdf"}:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Upload a PNG, JPG, JPEG, or PDF.",
        )

    filepath = None
    pages_processed = 1

    try:
        with tempfile.NamedTemporaryFile(
            suffix=extension,
            delete=False,
        ) as temporary_file:
            filepath = temporary_file.name
            shutil.copyfileobj(file.file, temporary_file)

        extracted_text = ""
        if extension in {".jpg", ".jpeg", ".png"}:
            image = cv2.imread(filepath)
            extracted_text = extract_image_text(image)
        else:
            with fitz.open(filepath) as pdf:
                pages_processed = len(pdf)
                for page in pdf:
                    direct_text = page.get_text().strip()
                    if direct_text:
                        extracted_text += direct_text + "\n\n"
                        continue

                    pix = page.get_pixmap(
                        dpi=100,
                        colorspace=fitz.csRGB,
                        alpha=False,
                    )
                    image = np.frombuffer(
                        pix.samples,
                        dtype=np.uint8,
                    ).reshape(pix.height, pix.width, pix.n)
                    extracted_text += extract_image_text(image, is_rgb=True) + "\n\n"

        if not extracted_text.strip():
            extracted_text = "No text detected in the document."

        return {
            "filename": file.filename,
            "pages_processed": pages_processed,
            "characters": len(extracted_text),
            "text": extracted_text,
        }
    except fitz.FileDataError as error:
        raise HTTPException(status_code=400, detail="Invalid or unreadable PDF.") from error
    finally:
        if filepath and os.path.exists(filepath):
            os.remove(filepath)
