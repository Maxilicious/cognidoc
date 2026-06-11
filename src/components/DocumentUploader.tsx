import React, { useState, useRef } from 'react';
import { FileUp, Loader2, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import type { ProcessingState } from '@/types';

interface DocumentUploaderProps {
  processingState: ProcessingState;
  onUpload: (file: File) => void;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  processingState,
  onUpload,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onUpload(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  };

  const isProcessing = processingState.status !== 'idle' && processingState.status !== 'error' && processingState.status !== 'done';

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-200 hover:border-blue-400 hover:bg-blue-50/50
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
          ${isProcessing ? 'pointer-events-none opacity-70' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        {isProcessing ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <div className="space-y-2 w-full max-w-xs">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{processingState.message}</span>
                <span>{processingState.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${processingState.progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : processingState.status === 'done' ? (
          <div className="flex flex-col items-center gap-2 animate-fade-in">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <p className="text-green-700 font-medium">{processingState.message}</p>
          </div>
        ) : processingState.status === 'error' ? (
          <div className="flex flex-col items-center gap-2 animate-fade-in">
            <AlertCircle className="w-8 h-8 text-red-600" />
            <p className="text-red-700 font-medium">{processingState.message}</p>
            <p className="text-sm text-gray-500">Click to try again</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <FileUp className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">
                Drop a PDF here, or click to browse
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Supports text-based PDFs up to 50MB
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
              <FileText className="w-3 h-3" />
              <span>AI will extract and index all text automatically</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
