import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/db';
import { aiService } from '@/lib/ai-service';
import { vectorStore } from '@/lib/vector-store';
import { extractTextFromPDF } from '@/lib/pdf-processor';
import type { Document, ProcessingState, QAResult } from '@/types';
import { generateId } from '@/lib/utils';

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [processingState, setProcessingState] = useState<ProcessingState>({
    status: 'idle',
    progress: 0,
    message: '',
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const docs = await db.getAllDocuments();
      setDocuments(docs);
      vectorStore.loadFromDocuments(docs);
      setIsInitialized(true);
    } catch (err) {
      console.error('Failed to load documents:', err);
      setIsInitialized(true);
    }
  };

  const processFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.pdf')) {
      setProcessingState({
        status: 'error',
        progress: 0,
        message: 'Only PDF files are supported',
      });
      return;
    }

    setProcessingState({
      status: 'extracting',
      progress: 10,
      message: 'Extracting text from PDF...',
    });

    try {
      await aiService.init();

      const text = await extractTextFromPDF(file);
      
      if (!text.trim()) {
        setProcessingState({
          status: 'error',
          progress: 0,
          message: 'No text found in PDF (might be a scanned image)',
        });
        return;
      }

      setProcessingState({
        status: 'chunking',
        progress: 40,
        message: 'Splitting into chunks...',
      });

      const chunks = await aiService.createChunks(text, generateId());

      setProcessingState({
        status: 'embedding',
        progress: 70,
        message: `Creating embeddings for ${chunks.length} chunks...`,
      });

      const wordCount = text.split(/\s+/).length;
      const doc: Document = {
        id: generateId(),
        name: file.name,
        text,
        chunks,
        createdAt: Date.now(),
        wordCount,
      };

      await db.saveDocument(doc);
      vectorStore.addChunks(chunks);

      const docs = await db.getAllDocuments();
      setDocuments(docs);

      setProcessingState({
        status: 'done',
        progress: 100,
        message: 'Document processed successfully!',
      });

      setTimeout(() => {
        setProcessingState({ status: 'idle', progress: 0, message: '' });
      }, 3000);
    } catch (err) {
      console.error('Processing failed:', err);
      setProcessingState({
        status: 'error',
        progress: 0,
        message: err instanceof Error ? err.message : 'Processing failed',
      });
    }
  }, []);

  const deleteDocument = useCallback(async (id: string) => {
    await db.deleteDocument(id);
    vectorStore.removeDocumentChunks(id);
    const docs = await db.getAllDocuments();
    setDocuments(docs);
  }, []);

  const askQuestion = useCallback(async (question: string): Promise<QAResult> => {
    if (!question.trim()) {
      return {
        answer: 'Please enter a question.',
        confidence: 0,
        sourceChunks: [],
        context: '',
      };
    }

    await aiService.init();

    const queryEmbedding = await aiService.embedText(question);
    const relevantChunks = vectorStore.search(queryEmbedding, 3);

    if (relevantChunks.length === 0) {
      return {
        answer: 'No relevant documents found. Please upload some PDFs first.',
        confidence: 0,
        sourceChunks: [],
        context: '',
      };
    }

    const context = relevantChunks.map((c) => c.text).join('\n\n');
    const result = await aiService.answerQuestion(question, context);
    result.sourceChunks = relevantChunks;

    return result;
  }, []);

  return {
    documents,
    processingState,
    isInitialized,
    processFile,
    deleteDocument,
    askQuestion,
  };
}
