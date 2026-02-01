import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, FileText, Link, Loader2, X } from 'lucide-react';

interface PaperUploadProps {
  onUpload: (file?: File, arxivId?: string) => Promise<void>;
  isLoading: boolean;
}

export default function PaperUpload({ onUpload, isLoading }: PaperUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [arxivId, setArxivId] = useState('');
  const [uploadMode, setUploadMode] = useState<'file' | 'arxiv'>('file');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
      setArxivId('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } =
    useDropzone({
      onDrop,
      accept: {
        'application/pdf': ['.pdf'],
      },
      maxFiles: 1,
      disabled: isLoading,
    });

  const handleSubmit = async () => {
    if (uploadMode === 'file' && selectedFile) {
      await onUpload(selectedFile);
    } else if (uploadMode === 'arxiv' && arxivId) {
      await onUpload(undefined, arxivId);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  const getDropzoneClass = () => {
    let baseClass =
      'relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200';

    if (isDragActive) {
      if (isDragAccept) {
        return `${baseClass} dropzone-accept`;
      }
      if (isDragReject) {
        return `${baseClass} dropzone-reject`;
      }
      return `${baseClass} dropzone-active`;
    }

    if (selectedFile) {
      return `${baseClass} border-primary-300 bg-primary-50`;
    }

    return `${baseClass} border-gray-300 hover:border-primary-400 hover:bg-gray-50`;
  };

  return (
    <div className="paper-card p-8">
      {/* Mode Toggle */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex rounded-lg bg-gray-100 p-1">
          <button
            onClick={() => setUploadMode('file')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              uploadMode === 'file'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Upload className="w-4 h-4 inline mr-2" />
            Upload PDF
          </button>
          <button
            onClick={() => setUploadMode('arxiv')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              uploadMode === 'arxiv'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Link className="w-4 h-4 inline mr-2" />
            arXiv ID
          </button>
        </div>
      </div>

      {uploadMode === 'file' ? (
        <div>
          <div {...getRootProps()} className={getDropzoneClass()}>
            <input {...getInputProps()} />

            {selectedFile ? (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-3"
              >
                <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary-600" />
                </div>
                <div>
                  <p className="font-medium text-academic-ink">{selectedFile.name}</p>
                  <p className="text-sm text-academic-muted">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    clearFile();
                  }}
                  className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                  Remove
                </button>
              </motion.div>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                  <Upload className="w-8 h-8 text-gray-400" />
                </div>
                <div>
                  <p className="text-lg font-medium text-academic-ink">
                    {isDragActive
                      ? isDragAccept
                        ? 'Drop the paper here'
                        : 'Only PDF files are accepted'
                      : 'Drag & drop your paper here'}
                  </p>
                  <p className="text-sm text-academic-muted mt-1">
                    or click to browse files
                  </p>
                </div>
                <p className="text-xs text-gray-400">Supports PDF files up to 50MB</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-md mx-auto space-y-4">
          <div>
            <label
              htmlFor="arxiv-id"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              arXiv Paper ID
            </label>
            <input
              type="text"
              id="arxiv-id"
              value={arxivId}
              onChange={(e) => setArxivId(e.target.value)}
              placeholder="e.g., 2301.07041 or arXiv:2301.07041"
              className="input-field"
              disabled={isLoading}
            />
          </div>
          <p className="text-xs text-gray-500">
            Enter the arXiv ID (e.g., 2301.07041) or full arXiv URL. We'll fetch the
            paper automatically.
          </p>
        </div>
      )}

      {/* Submit Button */}
      <div className="mt-8 text-center">
        <button
          onClick={handleSubmit}
          disabled={
            isLoading ||
            (uploadMode === 'file' && !selectedFile) ||
            (uploadMode === 'arxiv' && !arxivId)
          }
          className="btn-primary px-8 py-3 text-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <FileText className="w-5 h-5 mr-2" />
              Extract Algorithms
            </>
          )}
        </button>
      </div>

      {/* Help Text */}
      <div className="mt-6 text-center">
        <p className="text-sm text-academic-muted">
          Supported formats: PDF with selectable text.{' '}
          <span className="text-primary-600 hover:underline cursor-pointer">
            Learn more about supported papers
          </span>
        </p>
      </div>
    </div>
  );
}
