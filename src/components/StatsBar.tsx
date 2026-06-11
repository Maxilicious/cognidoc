import React from 'react';
import { Cpu, HardDrive, Database } from 'lucide-react';
import type { Document } from '@/types';

interface StatsBarProps {
  documents: Document[];
  modelStatus: string;
  chunks: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  documents,
  modelStatus,
  chunks,
}) => {
  const totalWords = documents.reduce((sum, d) => sum + d.wordCount, 0);

  return (
    <div className="flex items-center gap-4 text-xs text-gray-500">
      <div className="flex items-center gap-1.5">
        <HardDrive className="w-3.5 h-3.5" />
        <span>{documents.length} doc{documents.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Database className="w-3.5 h-3.5" />
        <span>{totalWords.toLocaleString()} words</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Cpu className="w-3.5 h-3.5" />
        <span>{chunks} chunks</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`w-2 h-2 rounded-full ${
            modelStatus.includes('ready')
              ? 'bg-green-500'
              : modelStatus.includes('loading')
              ? 'bg-yellow-500 animate-pulse'
              : 'bg-gray-400'
          }`}
        />
        <span className="truncate max-w-[150px]" title={modelStatus}>
          {modelStatus || 'AI idle'}
        </span>
      </div>
    </div>
  );
};
