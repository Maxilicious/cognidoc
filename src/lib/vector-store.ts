import { cosineSimilarity } from '@/lib/utils';
import type { TextChunk } from '@/types';

class VectorStore {
  private chunks: TextChunk[] = [];

  addChunks(newChunks: TextChunk[]) {
    this.chunks.push(...newChunks);
  }

  removeDocumentChunks(documentId: string) {
    this.chunks = this.chunks.filter((c) => c.documentId !== documentId);
  }

  search(queryEmbedding: number[], topK: number = 5): TextChunk[] {
    const scored = this.chunks.map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }));

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map((s) => s.chunk);
  }

  clear() {
    this.chunks = [];
  }

  loadFromDocuments(docs: { chunks: TextChunk[] }[]) {
    this.chunks = [];
    for (const doc of docs) {
      this.addChunks(doc.chunks);
    }
  }

  get size() {
    return this.chunks.length;
  }
}

export const vectorStore = new VectorStore();
