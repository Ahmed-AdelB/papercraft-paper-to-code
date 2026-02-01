import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion } from 'framer-motion';
import {
  Copy,
  Check,
  Download,
  Sun,
  Moon,
  FileCode,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { GeneratedCode } from '../types';

interface CodeOutputProps {
  codeFile: GeneratedCode;
}

const languageIcons: Record<string, string> = {
  python: '🐍',
  typescript: '📘',
  javascript: '📒',
  rust: '🦀',
  go: '🐹',
};

const languageLabels: Record<string, string> = {
  python: 'Python',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  rust: 'Rust',
  go: 'Go',
};

export default function CodeOutput({ codeFile }: CodeOutputProps) {
  const [copied, setCopied] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(codeFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([codeFile.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = codeFile.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLanguageForHighlighter = (language: string): string => {
    const mapping: Record<string, string> = {
      python: 'python',
      typescript: 'typescript',
      javascript: 'javascript',
      rust: 'rust',
      go: 'go',
    };
    return mapping[language.toLowerCase()] || language;
  };

  const lineCount = codeFile.code.split('\n').length;

  return (
    <motion.div
      layout
      className={`paper-card overflow-hidden ${
        isExpanded ? 'fixed inset-4 z-50 flex flex-col' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-primary-500" />
            <span className="font-mono text-sm font-medium text-academic-ink">
              {codeFile.filename}
            </span>
          </div>
          <span className="badge badge-purple">
            {languageIcons[codeFile.language.toLowerCase()] || '📄'}{' '}
            {languageLabels[codeFile.language.toLowerCase()] || codeFile.language}
          </span>
          <span className="text-xs text-academic-muted">{lineCount} lines</span>
        </div>

        <div className="flex items-center gap-1">
          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title={isDarkTheme ? 'Light theme' : 'Dark theme'}
          >
            {isDarkTheme ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* Expand/Collapse */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Copy code"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Download file"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div
        className={`syntax-highlighter-wrapper ${
          isExpanded ? 'flex-1 overflow-auto' : 'max-h-96 overflow-auto'
        }`}
      >
        <SyntaxHighlighter
          language={getLanguageForHighlighter(codeFile.language)}
          style={isDarkTheme ? oneDark : oneLight}
          showLineNumbers
          wrapLines
          customStyle={{
            margin: 0,
            borderRadius: 0,
            fontSize: '0.875rem',
            lineHeight: '1.5',
          }}
          lineNumberStyle={{
            minWidth: '3em',
            paddingRight: '1em',
            color: isDarkTheme ? '#636d83' : '#9ca3af',
            borderRight: isDarkTheme ? '1px solid #3e4451' : '1px solid #e5e7eb',
            marginRight: '1em',
          }}
        >
          {codeFile.code}
        </SyntaxHighlighter>
      </div>

      {/* Footer with metadata */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-academic-muted">
          <span>
            Generated from algorithm:{' '}
            <span className="font-medium text-primary-600">
              {codeFile.algorithmId}
            </span>
          </span>
          <span>
            {new Blob([codeFile.code]).size.toLocaleString()} bytes
          </span>
        </div>
      </div>

      {/* Overlay background when expanded */}
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/50 -z-10"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </motion.div>
  );
}
