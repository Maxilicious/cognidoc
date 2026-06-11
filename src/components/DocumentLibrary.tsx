import React, { useState } from 'react';
import { FileText, Trash2, ChevronDown, ChevronUp, Search, Clock } from 'lucide-react';
import type { Document } from '@/types';
import { formatDate } from '@/lib/utils';

interface DocumentLibraryProps {
  documents: Document[];
  onDelete: (id: string) => void;
}

export const DocumentLibrary: React.FC<DocumentLibraryProps> = ({
  documents,
  onDelete,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (documents.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="text-lg font-medium text-gray-400">No documents yet</p>
        <p className="text-sm">Upload a PDF to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search documents..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((doc, index) => (
          <div
            key={doc.id}
            className="border border-gray-200 rounded-lg bg-white hover:shadow-sm transition-shadow animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div
              className="flex items-center justify-between p-4 cursor-pointer"
              onClick={() => setExpandedId(expandedId === doc.id ? null : doc.id)}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-red-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(doc.createdAt)}
                    </span>
                    <span>{doc.wordCount.toLocaleString()} words</span>
                    <span>{doc.chunks.length} chunks</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(doc.id);
                  }}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                {expandedId === doc.id ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </div>
            </div>

            {expandedId === doc.id && (
              <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                <p className="text-sm text-gray-700 line-clamp-6 font-mono bg-gray-50 p-3 rounded-lg">
                  {doc.text.slice(0, 2000)}
                  {doc.text.length > 2000 && '...'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && searchTerm && (
        <p className="text-center text-sm text-gray-500 py-4">
          No documents match &ldquo;{searchTerm}&rdquo;
        </p>
      )}
    </div>
  );
};
