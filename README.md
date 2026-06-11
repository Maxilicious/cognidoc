# CogniDoc

AI-powered document research assistant that runs entirely in your browser. Upload PDFs, get instant semantic search, and ask questions with cited answers — no data ever leaves your device.

## Features

- **PDF Processing** – Extract text from any text-based PDF
- **Semantic Search** – Vector embeddings powered by `all-MiniLM-L6-v2` for context-aware retrieval
- **AI Question Answering** – Ask natural-language questions about your documents and get precise, cited answers using `distilbert-base-cased-distilled-squad`
- **Local-First** – All documents, embeddings, and models stay in your browser (IndexedDB + Transformers.js)
- **Privacy** – Zero network calls to external AI APIs; fully offline-capable after initial model download

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript |
| Styling | Tailwind CSS |
| AI/ML | Transformers.js (ONNX runtime in-browser) |
| PDF Parsing | PDF.js |
| Storage | IndexedDB |
| Build Tool | Vite 5 |

## Architecture

```
┌─────────────────┐     ┌──────────────┐     ┌─────────────┐
│  PDF Upload     │────▶│ PDF Extractor │────▶│  Chunker    │
└─────────────────┘     └──────────────┘     └─────────────┘
                                                    │
                          ┌────────────────────────┘
                          ▼
                   ┌─────────────┐     ┌─────────────┐
                   │  Embedder   │────▶│ Vector Store │
                   │(MiniLM-L6-v2)│     │(In-Memory)  │
                   └─────────────┘     └─────────────┘
                                              │
┌─────────────────┐     ┌────────────────────┘
│  Chat Interface │◀────┤ Semantic Search
│  (Q&A Pipeline) │      │ (cosine similarity)
└─────────────────┘     └─────────────────────────────┘
        │
        ▼
   DistilBERT QA
```

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

> **Note:** The dev server requires `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers for Transformers.js multi-threading. Vite is already configured with these headers.

## Usage

1. **Upload a PDF** – Drag and drop or click to select a PDF file
2. **Wait for processing** – The app extracts text, creates chunks, and generates embeddings
3. **Switch to "Ask AI"** – Ask natural language questions about your documents
4. **Review sources** – Every answer includes citations to the relevant document chunks

## Data Flow

1. PDF is parsed to raw text via `pdfjs-dist`
2. Text is split into sentence-aware chunks (max 512 chars)
3. Each chunk is embedded using `Xenova/all-MiniLM-L6-v2`
4. Embeddings are stored in IndexedDB alongside the original document
5. An in-memory vector store enables fast cosine-similarity search
6. User queries are embedded and matched against document chunks
7. Top-k chunks are fed into the DistilBERT QA pipeline for answer extraction

## Project Structure

```
cognidoc/
├── src/
│   ├── components/       # React UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Core services (AI, DB, PDF, vector store)
│   ├── types/            # TypeScript type definitions
│   ├── App.tsx           # Main application shell
│   └── main.tsx          # Entry point
├── public/               # Static assets
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## License

MIT
