import { pipeline, type FeatureExtractionPipeline, type QuestionAnsweringPipeline } from '@xenova/transformers';
import { generateId } from '@/lib/utils';
import type { TextChunk, QAResult } from '@/types';

interface ModelStatus {
  embedding: 'idle' | 'loading' | 'ready' | 'error';
  qa: 'idle' | 'loading' | 'ready' | 'error';
  progress: string;
}

type StatusCallback = (status: ModelStatus) => void;

class AIService {
  private embedder: FeatureExtractionPipeline | null = null;
  private qaPipeline: QuestionAnsweringPipeline | null = null;
  private statusCallback: StatusCallback | null = null;
  private _status: ModelStatus = {
    embedding: 'idle',
    qa: 'idle',
    progress: '',
  };

  onStatusChange(callback: StatusCallback) {
    this.statusCallback = callback;
  }

  get status(): ModelStatus {
    return { ...this._status };
  }

  private updateStatus(partial: Partial<ModelStatus>) {
    this._status = { ...this._status, ...partial };
    this.statusCallback?.(this._status);
  }

  async init() {
    if (this.embedder && this.qaPipeline) return;

    this.updateStatus({ embedding: 'loading', progress: 'Loading embedding model (50MB)...' });

    try {
      this.embedder = await pipeline(
        'feature-extraction',
        'Xenova/all-MiniLM-L6-v2',
        { quantized: false }
      );
      this.updateStatus({ embedding: 'ready', progress: 'Embedding model ready' });
    } catch (err) {
      console.error('Failed to load embedder:', err);
      this.updateStatus({ embedding: 'error', progress: 'Embedding model failed' });
      throw err;
    }

    this.updateStatus({ qa: 'loading', progress: 'Loading QA model (500MB)...' });

    try {
      this.qaPipeline = await pipeline(
        'question-answering',
        'Xenova/distilbert-base-cased-distilled-squad',
        { quantized: true }
      );
      this.updateStatus({ qa: 'ready', progress: 'All models ready' });
    } catch (err) {
      console.error('Failed to load QA model:', err);
      this.updateStatus({ qa: 'error', progress: 'QA model failed' });
      throw err;
    }
  }

  async createChunks(text: string, documentId: string): Promise<TextChunk[]> {
    if (!this.embedder) throw new Error('Embedder not initialized');

    const chunks = this.splitIntoChunks(text, 512);
    const textChunks: TextChunk[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embedding = await this.embedText(chunk.text);

      textChunks.push({
        id: generateId(),
        documentId,
        text: chunk.text,
        embedding,
        startIndex: chunk.startIndex,
        endIndex: chunk.endIndex,
      });
    }

    return textChunks;
  }

  async embedText(text: string): Promise<number[]> {
    if (!this.embedder) throw new Error('Embedder not initialized');
    const result = await this.embedder(text, { pooling: 'mean', normalize: true });
    return Array.from(result.data) as number[];
  }

  async answerQuestion(question: string, context: string): Promise<QAResult> {
    if (!this.qaPipeline) {
      return {
        answer: 'AI model is still loading. Please wait a moment and try again.',
        confidence: 0,
        sourceChunks: [],
        context: '',
      };
    }

    try {
      const result = await this.qaPipeline(question, context);
      const output = Array.isArray(result) ? result[0] : result;
      return {
        answer: output.answer,
        confidence: output.score,
        sourceChunks: [],
        context: context.slice(Math.max(0, output.answer.length - 200), output.answer.length + 200),
      };
    } catch (err) {
      console.error('QA failed:', err);
      return {
        answer: 'Failed to get an answer. The context might be too long or empty.',
        confidence: 0,
        sourceChunks: [],
        context: '',
      };
    }
  }

  private splitIntoChunks(text: string, maxLength: number) {
    const sentences = text.match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g) || [text];
    const chunks: { text: string; startIndex: number; endIndex: number }[] = [];
    let currentChunk = '';
    let currentStart = 0;
    let globalIndex = 0;

    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (!trimmed) continue;

      if (currentChunk.length + trimmed.length > maxLength && currentChunk.length > 0) {
        chunks.push({
          text: currentChunk.trim(),
          startIndex: currentStart,
          endIndex: globalIndex,
        });
        currentChunk = trimmed;
        currentStart = globalIndex;
      } else {
        currentChunk += ' ' + trimmed;
      }
      globalIndex += trimmed.length + 1;
    }

    if (currentChunk.trim()) {
      chunks.push({
        text: currentChunk.trim(),
        startIndex: currentStart,
        endIndex: globalIndex,
      });
    }

    if (chunks.length === 0 && text.trim()) {
      chunks.push({ text: text.trim(), startIndex: 0, endIndex: text.length });
    }

    return chunks;
  }
}

export const aiService = new AIService();
