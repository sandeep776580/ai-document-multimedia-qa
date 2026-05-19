# AI Multimedia Q&A Application

## Features

- Upload PDF, audio, and video files
- AI chatbot interaction
- AI summaries
- Timestamp-based multimedia support
- Docker support
- GitHub Actions CI/CD

---

## Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Docker

```bash
docker-compose up --build
```

---

## API Endpoints

### Upload File
POST /upload

### Chat
POST /chat

### Summary
POST /summary

---

## Testing

```bash
pytest
```