import { useState, useEffect } from 'react';
import { BookOpen, MessageSquare, BrainCircuit, Loader2 } from 'lucide-react';
import { useDocuments } from '@/hooks/useDocuments';
import { aiService } from '@/lib/ai-service';
import { DocumentUploader } from '@/components/DocumentUploader';
import { DocumentLibrary } from '@/components/DocumentLibrary';
import { ChatInterface } from '@/components/ChatInterface';
import { StatsBar } from '@/components/StatsBar';
import type { ViewMode } from '@/types';
import './index.css';

function App() {
  const [view, setView] = useState<ViewMode>('library');
  const [initError, setInitError] = useState<string | null>(null);
  const {
    documents,
    processingState,
    isInitialized,
    processFile,
    deleteDocument,
    askQuestion,
  } = useDocuments();

  const [modelStatus, setModelStatus] = useState('Initializing...');

  useEffect(() => {
    aiService.onStatusChange((status) => {
      if (status.embedding === 'error' || status.qa === 'error') {
        setModelStatus('AI init failed');
      } else if (status.embedding === 'ready' && status.qa === 'ready') {
        setModelStatus('AI ready');
      } else {
        setModelStatus(status.progress);
      }
    });

    aiService.init().catch((err) => {
      console.error('AI init failed:', err);
      setInitError(
        'Failed to initialize AI models. This might be due to network restrictions or insufficient memory.'
      );
    });
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your document library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
                <BrainCircuit className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                  CogniDoc
                </h1>
                <p className="text-xs text-gray-500">
                  AI Document Research Assistant
                </p>
              </div>
            </div>

            <StatsBar
              documents={documents}
              modelStatus={modelStatus}
              chunks={documents.reduce((s, d) => s + d.chunks.length, 0)}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {initError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {initError}
          </div>
        )}

        {/* Uploader */}
        <div className="mb-6">
          <DocumentUploader
            processingState={processingState}
            onUpload={processFile}
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-gray-200/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setView('library')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              view === 'library'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Library
          </button>
          <button
            onClick={() => setView('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              view === 'chat'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Ask AI
            {documents.length > 0 && (
              <span className="bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full">
                {documents.length}
              </span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm min-h-[400px]">
          {view === 'library' ? (
            <div className="p-4">
              <DocumentLibrary
                documents={documents}
                onDelete={deleteDocument}
              />
            </div>
          ) : (
            <div className="h-[600px]">
              <ChatInterface
                onAsk={askQuestion}
                documentCount={documents.length}
              />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-4">
        <div className="max-w-5xl mx-auto px-4 text-center text-xs text-gray-400">
          <p>
            Runs entirely in your browser. Documents and AI models never leave
            your device.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
