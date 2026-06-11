export interface Document {
  id: string;
  name: string;
  text: string;
  chunks: TextChunk[];
  createdAt: number;
  wordCount: number;
}

export interface TextChunk {
  id: string;
  documentId: string;
  text: string;
  embedding: number[];
  startIndex: number;
  endIndex: number;
}

export interface QAResult {
  answer: string;
  confidence: number;
  sourceChunks: TextChunk[];
  context: string;
}

export interface ProcessingState {
  status: 'idle' | 'extracting' | 'chunking' | 'embedding' | 'done' | 'error';
  progress: number;
  message: string;
}

export type ViewMode = 'library' | 'chat';
