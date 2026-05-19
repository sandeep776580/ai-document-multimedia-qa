from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from transformers import pipeline
from dotenv import load_dotenv
import os

try:
    import openai
except ImportError:
    openai = None

load_dotenv()

app = FastAPI()

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
if OPENAI_API_KEY and openai is not None:
    openai.api_key = OPENAI_API_KEY

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

stored_text = ""

generator = pipeline(
    "text-generation",
    model="gpt2"
)

@app.get("/")
def root():
    return {
        "message": "Backend Running Successfully"
    }

@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    global stored_text

    os.makedirs("uploads", exist_ok=True)

    file_path = f"uploads/{file.filename}"

    with open(file_path, "wb") as f:
        f.write(await file.read())

    text = ""
    file_lower = file.filename.lower()

    if file_lower.endswith(".pdf"):
        reader = PdfReader(file_path)

        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted

        stored_text = text
        return {
            "message": "PDF uploaded successfully",
            "characters_extracted": len(text)
        }

    if file_lower.endswith((".mp4", ".mp3")):
        if OPENAI_API_KEY and openai is not None:
            try:
                with open(file_path, "rb") as media_file:
                    try:
                        transcript = openai.Audio.transcribe("whisper-1", media_file)
                    except AttributeError:
                        transcript = openai.Audio.transcriptions.create(model="whisper-1", file=media_file)

                text = transcript.get("text", "")
                stored_text = text
                return {
                    "message": "Media uploaded and transcribed successfully",
                    "characters_extracted": len(text)
                }
            except Exception as e:
                stored_text = ""
                return {
                    "message": "Media uploaded, but transcription failed.",
                    "error": str(e)
                }

        stored_text = ""
        return {
            "message": "Media uploaded, but transcription is unavailable.",
            "error": "Set OPENAI_API_KEY in backend environment to enable Whisper transcription for MP4/MP3."
        }

    stored_text = ""
    return {
        "message": "Unsupported file type. Upload a PDF, MP4, or MP3.",
        "characters_extracted": 0
    }

@app.post("/chat")
async def chat(payload: dict):
    global stored_text

    question = payload.get("question")

    if not stored_text:
        return {
            "answer": "Please upload a PDF, MP4, or MP3 with transcription available first."
        }

    try:
        prompt = f"""
Context:
{stored_text[:2000]}

Question:
{question}

Answer:
"""

        result = generator(
            prompt,
            max_new_tokens=50,
            num_return_sequences=1
        )

        answer = result[0]["generated_text"]

        return {
            "answer": answer,
            "timestamp": "01:24"
        }

    except Exception as e:
        return {
            "answer": str(e)
        }

@app.post("/summary")
async def summary():
    global stored_text

    if not stored_text:
        return {
            "summary": "Please upload a PDF, MP4, or MP3 with transcription available first."
        }

    try:
        prompt = f"""
Summarize the following document in 2-3 sentences:

{stored_text[:1200]}

Summary:
"""

        result = generator(
            prompt,
            max_new_tokens=80,
            num_return_sequences=1
        )

        summary_text = result[0]["generated_text"]
        summary = summary_text.split("Summary:")[-1].strip()

        return {
            "summary": summary
        }

    except Exception as e:
        return {
            "summary": str(e)
        }
