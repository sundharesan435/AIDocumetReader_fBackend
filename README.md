# 📄 AI PDF Intelligence Platform — Backend (Node.js)

Sundhar, idhu unga portfolio project-oda **backend part**. Full pipeline padi
step-by-step build panniruken. Kீழ vera edition-la ovvoru part-um Tamil-la
explain pannirukken.

## 🧠 Full Pipeline Flow

```
React (Frontend)
      ↓
Node.js (Express API)
      ↓
Upload PDF          →  routes/pdfRoutes.js  +  middleware/uploadMiddleware.js
      ↓
PDF Parsing         →  services/pdfParserService.js   (pdf-parse library)
      ↓
OCR (if scanned)    →  services/ocrService.js          (tesseract.js + pdf-poppler)
      ↓
Chunking            →  services/chunkingService.js     (LangChain text splitter)
      ↓
Embedding           →  services/embeddingService.js    (HuggingFace embeddings)
      ↓
MongoDB Atlas
Vector Search       →  services/vectorSearchService.js (Atlas $vectorSearch)
      ↓
LangChain.js         →  services/langchainService.js    (RAG chain orchestration)
      ↓
Groq (LLM)          →  services/groqService.js         (chat + summary)
      ↓
AI Chat + Summary   →  controllers/chatController.js + pdfController.js
```

## 📁 Folder Structure — Ovvoru File Ena Velai Pannum

| File | Velai (Tamil-la) |
|---|---|
| `server.js` | Main entry point. Express app start pannum, routes mount pannum, DB connect pannum. |
| `config/db.js` | MongoDB Atlas-oda connection setup pannum. |
| `models/User.js` | Login/Register-ku User schema. Password bcrypt-la hash panni store pannum. |
| `models/Document.js` | Upload panna ovvoru PDF-oda metadata (status, page count, summary) track pannum. |
| `models/ChatHistory.js` | Chat widget-la question-answer ovvoru pair-um store pannum (Dashboard History-ku). |
| `middleware/authMiddleware.js` | JWT token check panni, protected routes-ah secure pannum. |
| `middleware/uploadMiddleware.js` | Multer use panni PDF file-ah disk-la save pannum (PDF mattum allow). |
| `controllers/authController.js` | Register + Login logic, JWT token generate pannum. |
| `controllers/pdfController.js` | **Main pipeline orchestrator** — upload → parse → OCR → chunk → embed → store → summary, ellam sequence-ah call pannum. |
| `controllers/chatController.js` | Chat widget backend — question embed panni, vector search panni, Groq-kku anuppi answer vaangum. |
| `services/pdfParserService.js` | `pdf-parse` library vachu PDF-la irundhu text extract pannum. Scanned PDF-ah detect pannum. |
| `services/ocrService.js` | Scanned PDF na, page-ah image-ah convert panni (`pdf-poppler`), Tesseract OCR run pannum. |
| `services/chunkingService.js` | Periya text-ah 1000-character chunks-ah, 150-character overlap-oda split pannum. |
| `services/embeddingService.js` | Ovvoru chunk-ah vector (numbers array)-ah convert pannum — semantic meaning capture panna. |
| `services/vectorSearchService.js` | Vectors-ah MongoDB Atlas-la store pannum + `$vectorSearch` use panni similar chunks find pannum. |
| `services/langchainService.js` | LangChain.js oda high-level RAG chain — retriever + prompt + LLM ellam sequence-ah join pannum. |
| `services/groqService.js` | Groq API call panni, context + question anuppi answer/summary generate pannum. |
| `routes/*.js` | API endpoints define pannum (auth, pdf, chat). |
| `utils/errorHandler.js` | Centralized error handling middleware. |

## 🔑 Setup Steps

```bash
cd pdf-intelligence-backend
npm install --legacy-peer-deps
cp .env.example .env   # appuram .env file open panni real values fill pannunga
npm run dev             # nodemon use panni dev server start aagum
```

> **Note**: `@langchain/community` package-oda periya optional peer-dependency tree (sqlite,
> zep, etc.) irukkuradhala, plain `npm install` panna `ERESOLVE` conflict varum.
> Adhunala `--legacy-peer-deps` flag kudukanum — idhu safe-a use pannalam,
> namma project-ku thevaiyaana packages ellam correct-a install aagum.

### Required Accounts (Free tier podhum)
1. **MongoDB Atlas** — cluster create pannunga, Vector Search Index create pannunga (README-la mேலே vector index JSON kudukkirken `vectorSearchService.js` file comment-la).
2. **Groq Console** (console.groq.com) — free API key vaangunga.
3. **HuggingFace** — embedding API-ku free inference API key vaangunga.

### OCR Setup (Linux — IMPORTANT)

Scanned PDF-ku OCR pannanumna, system-la **poppler-utils** install pannanum
(idhு la irukura `pdftoppm` command thaan PDF pages-ah image-ah convert pannum).
`pdf-poppler` npm package unmaintained + Linux-la properly work aagaathu-nu
ella devu-um solranga, adhunala andha wrapper avoid panni, `services/ocrService.js`
directly `pdftoppm` binary-ah `child_process` mூlam call pannuthu.

```bash
# Ubuntu / Debian
sudo apt-get update
sudo apt-get install -y poppler-utils

# verify install aachu-nu check pannunga
pdftoppm -v
```

`pdftoppm` install pannama irundha, `extractTextWithOCR()` clear-a
"pdftoppm command kedaikala..." nu error kொடுக்கும்.

## 🔌 API Endpoints (reference — frontend integrate pannum bodhu use pannunga)

| Method | Endpoint | Velai |
|---|---|---|
| POST | `/api/auth/register` | New user register |
| POST | `/api/auth/login` | Login, JWT token vaangum |
| POST | `/api/pdf/upload` | PDF upload + full pipeline trigger (`pdf` field name-la multipart file) |
| GET | `/api/pdf/documents` | Login aana user-oda ella documents list |
| DELETE | `/api/pdf/documents/:id` | Document delete |
| POST | `/api/chat/:documentId` | Chat with PDF (body: `{ question }`) |
| GET | `/api/chat/:documentId/history` | Specific document-oda chat history |
| GET | `/api/chat/history/all` | Dashboard-ku recent activity |

## ⚠️ Note

Indha backend, request padi **frontend-oda integrate pannala**. Frontend standalone
UI mode-la irukum (dummy/mock data vachu). Neenga ready aana bodhu, frontend-oda
`fetch`/`axios` calls add panni, indha endpoints-oda connect pannikkalam.
