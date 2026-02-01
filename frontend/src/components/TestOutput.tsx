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
  TestTube,
  Maximize2,
  Minimize2,
  FlaskConical,
  Layers,
  Shuffle,
} from 'lucide-react';
import { GeneratedTest } from '../types';

interface TestOutputProps {
  testFile: GeneratedTest;
}

const testTypeConfig = {
  unit: {
    icon: FlaskConical,
    label: 'Unit Test',
    color: 'green',
    description: 'Tests individual functions in isolation',
  },
  integration: {
    icon: Layers,
    label: 'Integration Test',
    color: 'blue',
    description: 'Tests component interactions',
  },
  property: {
    icon: Shuffle,
    label: 'Property-Based Test',
    color: 'purple',
    description: 'Tests invariants with random inputs',
  },
};

export default function TestOutput({ testFile }: TestOutputProps) {
  const [copied, setCopied] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const testConfig = testTypeConfig[testFile.testType];
  const TestIcon = testConfig.icon;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(testFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([testFile.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = testFile.filename;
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

  const getBadgeColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      green: 'bg-green-100 text-green-800',
      blue: 'bg-blue-100 text-blue-800',
      purple: 'bg-purple-100 text-purple-800',
    };
    return colorMap[color] || 'bg-gray-100 text-gray-800';
  };

  const lineCount = testFile.code.split('\n').length;

  // Count test cases (approximate based on common patterns)
  const countTestCases = (code: string): number => {
    const patterns = [
      /def test_/g, // Python
      /it\s*\(/g, // Jest/Mocha
      /test\s*\(/g, // Vitest
      /#\[test\]/g, // Rust
      /func Test/g, // Go
    ];

    let count = 0;
    for (const pattern of patterns) {
      const matches = code.match(pattern);
      if (matches) {
        count += matches.length;
      }
    }
    return count || 1;
  };

  const testCount = countTestCases(testFile.code);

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
            <TestTube className="w-5 h-5 text-primary-500" />
            <span className="font-mono text-sm font-medium text-academic-ink">
              {testFile.filename}
            </span>
          </div>
          <span className={`badge ${getBadgeColorClasses(testConfig.color)}`}>
            <TestIcon className="w-3 h-3 mr-1" />
            {testConfig.label}
          </span>
          <span className="text-xs text-academic-muted">
            {testCount} test{testCount !== 1 ? 's' : ''} | {lineCount} lines
          </span>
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

      {/* Test Type Description */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
        <p className="text-xs text-academic-muted flex items-center gap-2">
          <TestIcon className="w-3 h-3" />
          {testConfig.description}
        </p>
      </div>

      {/* Code Content */}
      <div
        className={`syntax-highlighter-wrapper ${
          isExpanded ? 'flex-1 overflow-auto' : 'max-h-96 overflow-auto'
        }`}
      >
        <SyntaxHighlighter
          language={getLanguageForHighlighter(testFile.language)}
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
          {testFile.code}
        </SyntaxHighlighter>
      </div>

      {/* Footer with metadata */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-academic-muted">
          <div className="flex items-center gap-4">
            <span>
              Algorithm:{' '}
              <span className="font-medium text-primary-600">
                {testFile.algorithmId}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  testConfig.color === 'green'
                    ? 'bg-green-500'
                    : testConfig.color === 'blue'
                    ? 'bg-blue-500'
                    : 'bg-purple-500'
                }`}
              />
              {testConfig.label}
            </span>
          </div>
          <span>{new Blob([testFile.code]).size.toLocaleString()} bytes</span>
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
