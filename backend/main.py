from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import easyocr
import shutil
import os
import fitz  # PyMuPDF

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

reader = easyocr.Reader(["en"])


@app.get("/")
def home():
    return {"message": "AI OCR Scanner API Running"}


@app.post("/ocr")
async def scan_document(file: UploadFile = File(...)):

    filepath = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    text = ""

    # IMAGE
    if file.filename.lower().endswith((".png", ".jpg", ".jpeg")):
        result = reader.readtext(filepath)
        text = "\n".join([r[1] for r in result])

    # PDF
    elif file.filename.lower().endswith(".pdf"):

        pdf = fitz.open(filepath)

        for page in pdf:
            pix = page.get_pixmap()
            img_path = os.path.join(UPLOAD_FOLDER, f"page_{page.number}.png")
            pix.save(img_path)

            result = reader.readtext(img_path)

            text += "\n".join([r[1] for r in result])
            text += "\n"

        pdf.close()

    else:
        return {"error": "Unsupported file"}

    return {
        "filename": file.filename,
        "text": text
    }