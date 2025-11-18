# CV Builder — Fullstack (FastAPI + Next.js)

Türkçe ve English README bir arada sunulmuştur.

---

## 🇹🇷 Türkçe

### Genel Bakış
- Hızlı CV oluşturma: Bilgileri girin, önizleyin ve DOCX indirin.
- AI destekli metin iyileştirme: OpenRouter üzerinden ücretsiz modellere erişim.
- Görsel düzenleme: Fotoğrafı manuel kırpma (canlı önizleme).
- Şablon seçimi: `Klasik`, `Modern`, `Kompakt` DOCX düzenleri.

### Mimariler
- Frontend: Next.js App Router (`frontend/`), Tailwind sınıfları, AI proxy (`src/app/api/ai/route.ts`).
- Backend: FastAPI (`backend/`), `python-docx` ile DOCX üretimi, statik medya servisleme.

### Gereksinimler
- Node.js 18+
- Python 3.10+

### Kurulum ve Çalıştırma
1) Backend (FastAPI)
- Sanal ortam oluşturun ve bağımlılıkları kurun (örnek):
  ```bash
  # Windows PowerShell örneği
  cd backend
  python -m venv .venv
  .\.venv\Scripts\activate
  pip install fastapi uvicorn python-docx
  uvicorn app.main:app --reload --port 8000
  ```
- Sağlık kontrolü: `http://127.0.0.1:8000/api/health`

2) Frontend (Next.js)
- Ortam değişkenini ayarlayın:
  ```bash
  # frontend/.env.local
  OPENROUTER_API_KEY=sk-or-v1-... # kendi anahtarınızı yazın
  # opsiyonel: backend adresini değiştirmeniz gerekiyorsa
  NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000
  ```
- Sunucuyu başlatın:
  ```bash
  cd frontend
  npm install
  npm run dev
  # Local: http://localhost:3000
  ```

### Kullanım
- CV oluşturma: `http://localhost:3000/cv`
  - Deneyim/Eğitim/Yetenek ekleyip silebilirsiniz.
  - Fotoğrafı yüklemeden önce kırpma ekranıyla manuel kırpın.
  - Şablon seçin ve `DOCX İndir` butonuna basın.
- AI Asistan: `http://localhost:3000/ai`
  - Model seçip mesaj gönderin; yanıtlar proxy üzerinden OpenRouter’a iletilir.

### API Uç Noktaları (Backend)
- `POST /api/upload/image`
  - Form-Data: `image` (JPEG/PNG, max 5MB)
  - Yanıt: `{ id, url, mime_type, size_bytes }`
- `POST /api/cv/generate`
  - Gövde: `{ personal, summary, experience[], education[], skills[], photo_url?, template? }`
  - Yanıt: `{ id, url }` (indirilebilir DOCX linki)

### Kod Kalitesi ve Test
- Lint: `cd frontend && npm run lint`
- Test: `cd frontend && npm run test`

### Notlar
- AI çağrıları, frontend `api/ai` route’u içinden `OPENROUTER_API_KEY` ile yapılır.
- Üyelik sistemi yoktur; varsayılan sistem anahtarı kullanılır.

---

## 🇬🇧 English

### Overview
- Fast CV creation: fill details, preview, and download DOCX.
- AI-powered text improvement via OpenRouter (free models available).
- Image editing: manual crop with live preview.
- Template selection: `Classic`, `Modern`, `Compact` DOCX layouts.

### Architecture
- Frontend: Next.js App Router (`frontend/`), Tailwind classes, AI proxy (`src/app/api/ai/route.ts`).
- Backend: FastAPI (`backend/`), DOCX generation using `python-docx`, static media serving.

### Requirements
- Node.js 18+
- Python 3.10+

### Setup & Run
1) Backend (FastAPI)
- Create venv and install deps (example):
  ```bash
  cd backend
  python -m venv .venv
  .\.venv\Scripts\activate
  pip install fastapi uvicorn python-docx
  uvicorn app.main:app --reload --port 8000
  ```
- Health check: `http://127.0.0.1:8000/api/health`

2) Frontend (Next.js)
- Environment variables:
  ```bash
  # frontend/.env.local
  OPENROUTER_API_KEY=sk-or-v1-... # your key
  NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000 # optional
  ```
- Start dev server:
  ```bash
  cd frontend
  npm install
  npm run dev
  # Local: http://localhost:3000
  ```

### Usage
- CV page: `http://localhost:3000/cv`
  - Add/remove Experience/Education/Skills.
  - Manually crop photo before upload.
  - Pick a template and click `DOCX İndir`.
- AI page: `http://localhost:3000/ai`
  - Choose model and send a prompt; responses go through the proxy to OpenRouter.

### API Endpoints (Backend)
- `POST /api/upload/image` — Form-Data: `image` (JPEG/PNG, max 5MB). Returns `{ id, url, mime_type, size_bytes }`.
- `POST /api/cv/generate` — Body `{ personal, summary, experience[], education[], skills[], photo_url?, template? }`. Returns `{ id, url }`.

### Quality & Tests
- Lint: `cd frontend && npm run lint`
- Tests: `cd frontend && npm run test`

### Notes
- AI calls use `OPENROUTER_API_KEY` via the frontend proxy.
- No membership system; the app uses a single server-side API key.