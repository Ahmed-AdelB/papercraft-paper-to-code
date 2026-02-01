import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Github, Sparkles, Download, RefreshCw } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

import PaperUpload from './components/PaperUpload';
import AgentPipeline from './components/AgentPipeline';
import AlgorithmCard from './components/AlgorithmCard';
import CodeOutput from './components/CodeOutput';
import TestOutput from './components/TestOutput';

import { PaperResult, GeneratedCode, GeneratedTest } from './types';
import { uploadPaper, runDemo, pollPaperStatus } from './api';

type ViewTab = 'algorithms' | 'code' | 'tests';

function App() {
  const [currentResult, setCurrentResult] = useState<PaperResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>('algorithms');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string | null>(null);

  const handleUpload = useCallback(async (file?: File, arxivId?: string) => {
    setError(null);
    setIsProcessing(true);
    setCurrentResult(null);

    try {
      const response = await uploadPaper(file, arxivId);

      // Start polling for status
      pollPaperStatus(
        response.id,
        (result) => {
          setCurrentResult(result);
        },
        (result) => {
          setCurrentResult(result);
          setIsProcessing(false);
          if (result.algorithms.length > 0) {
            setSelectedAlgorithm(result.algorithms[0].id);
          }
        },
        (err) => {
          setError(err.message);
          setIsProcessing(false);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setIsProcessing(false);
    }
  }, []);

  const handleDemo = useCallback(async () => {
    setError(null);
    setIsProcessing(true);
    setCurrentResult(null);

    try {
      const response = await runDemo();

      pollPaperStatus(
        response.id,
        (result) => {
          setCurrentResult(result);
        },
        (result) => {
          setCurrentResult(result);
          setIsProcessing(false);
          if (result.algorithms.length > 0) {
            setSelectedAlgorithm(result.algorithms[0].id);
          }
        },
        (err) => {
          setError(err.message);
          setIsProcessing(false);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo failed');
      setIsProcessing(false);
    }
  }, []);

  const handleDownloadAll = useCallback(async () => {
    if (!currentResult) return;

    const zip = new JSZip();

    // Add code files
    currentResult.code.forEach((codeFile: GeneratedCode) => {
      zip.file(`code/${codeFile.filename}`, codeFile.code);
    });

    // Add test files
    currentResult.tests.forEach((testFile: GeneratedTest) => {
      zip.file(`tests/${testFile.filename}`, testFile.code);
    });

    // Add metadata
    const metadata = {
      paper: currentResult.metadata,
      algorithms: currentResult.algorithms.map((a) => ({
        name: a.name,
        description: a.description,
        complexity: a.complexity,
      })),
      generatedAt: new Date().toISOString(),
    };
    zip.file('metadata.json', JSON.stringify(metadata, null, 2));

    // Generate and download
    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, `papercraft-${currentResult.id}.zip`);
  }, [currentResult]);

  const handleReset = useCallback(() => {
    setCurrentResult(null);
    setIsProcessing(false);
    setError(null);
    setActiveTab('algorithms');
    setSelectedAlgorithm(null);
  }, []);

  const filteredCode = selectedAlgorithm
    ? currentResult?.code.filter((c) => c.algorithmId === selectedAlgorithm)
    : currentResult?.code;

  const filteredTests = selectedAlgorithm
    ? currentResult?.tests.filter((t) => t.algorithmId === selectedAlgorithm)
    : currentResult?.tests;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-academic-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary-100">
                <FileText className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h1 className="text-xl font-serif font-bold text-academic-ink">
                  PAPERCRAFT
                </h1>
                <p className="text-xs text-academic-muted">Paper to Code</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {currentResult && (
                <>
                  <button
                    onClick={handleDownloadAll}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download All
                  </button>
                  <button
                    onClick={handleReset}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    New Paper
                  </button>
                </>
              )}
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700"
            >
              <p className="font-medium">Error</p>
              <p className="text-sm mt-1">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Section */}
        {!currentResult && !isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Hero */}
            <div className="text-center py-8">
              <h2 className="text-4xl font-serif font-bold text-academic-ink mb-4">
                Transform Research Papers into Working Code
              </h2>
              <p className="text-lg text-academic-muted max-w-2xl mx-auto">
                Upload an academic paper or enter an arXiv ID, and our AI agents will
                extract algorithms and generate production-ready implementations with tests.
              </p>
            </div>

            {/* Upload Component */}
            <PaperUpload onUpload={handleUpload} isLoading={isProcessing} />

            {/* Demo Button */}
            <div className="text-center">
              <button
                onClick={handleDemo}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-50 text-primary-700 font-medium rounded-lg hover:bg-primary-100 transition-colors"
              >
                <Sparkles className="w-5 h-5" />
                Try Demo with Sample Paper
              </button>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <FeatureCard
                title="Algorithm Extraction"
                description="Identifies algorithms, pseudocode, and complexity analysis from papers"
                icon="algorithm"
              />
              <FeatureCard
                title="Code Generation"
                description="Generates clean, documented code in Python, TypeScript, or Rust"
                icon="code"
              />
              <FeatureCard
                title="Test Generation"
                description="Creates comprehensive unit tests and property-based tests"
                icon="test"
              />
            </div>
          </motion.div>
        )}

        {/* Processing/Results Section */}
        {(isProcessing || currentResult) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Paper Metadata */}
            {currentResult?.metadata && (
              <div className="paper-card p-6">
                <h2 className="text-2xl font-serif font-bold text-academic-ink mb-2">
                  {currentResult.metadata.title}
                </h2>
                <p className="text-academic-muted mb-3">
                  {currentResult.metadata.authors.join(', ')}
                  {currentResult.metadata.year && ` (${currentResult.metadata.year})`}
                </p>
                {currentResult.metadata.abstract && (
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {currentResult.metadata.abstract}
                  </p>
                )}
              </div>
            )}

            {/* Pipeline Visualization */}
            {currentResult?.pipeline && (
              <AgentPipeline stages={currentResult.pipeline} />
            )}

            {/* Results Tabs */}
            {currentResult?.status === 'completed' && (
              <div className="space-y-6">
                {/* Tab Navigation */}
                <div className="border-b border-academic-border">
                  <nav className="flex gap-8">
                    {(['algorithms', 'code', 'tests'] as ViewTab[]).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                          activeTab === tab
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        <span className="ml-2 text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                          {tab === 'algorithms'
                            ? currentResult.algorithms.length
                            : tab === 'code'
                            ? currentResult.code.length
                            : currentResult.tests.length}
                        </span>
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Algorithm Filter */}
                {currentResult.algorithms.length > 1 && activeTab !== 'algorithms' && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Filter by algorithm:</span>
                    <select
                      value={selectedAlgorithm || ''}
                      onChange={(e) =>
                        setSelectedAlgorithm(e.target.value || null)
                      }
                      className="input-field w-auto text-sm"
                    >
                      <option value="">All algorithms</option>
                      {currentResult.algorithms.map((algo) => (
                        <option key={algo.id} value={algo.id}>
                          {algo.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                  {activeTab === 'algorithms' && (
                    <motion.div
                      key="algorithms"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid gap-6"
                    >
                      {currentResult.algorithms.map((algorithm) => (
                        <AlgorithmCard
                          key={algorithm.id}
                          algorithm={algorithm}
                          isSelected={selectedAlgorithm === algorithm.id}
                          onSelect={() => setSelectedAlgorithm(algorithm.id)}
                        />
                      ))}
                    </motion.div>
                  )}

                  {activeTab === 'code' && (
                    <motion.div
                      key="code"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid gap-6"
                    >
                      {filteredCode?.map((codeFile, index) => (
                        <CodeOutput key={index} codeFile={codeFile} />
                      ))}
                    </motion.div>
                  )}

                  {activeTab === 'tests' && (
                    <motion.div
                      key="tests"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid gap-6"
                    >
                      {filteredTests?.map((testFile, index) => (
                        <TestOutput key={index} testFile={testFile} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-academic-border mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-academic-muted">
            PAPERCRAFT - Transforming academic knowledge into executable code
          </p>
        </div>
      </footer>
    </div>
  );
}

// Feature Card Component
function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: 'algorithm' | 'code' | 'test';
}) {
  const iconMap = {
    algorithm: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
    ),
    code: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
        />
      </svg>
    ),
    test: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  };

  return (
    <div className="paper-card p-6">
      <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600 mb-4">
        {iconMap[icon]}
      </div>
      <h3 className="text-lg font-serif font-semibold text-academic-ink mb-2">
        {title}
      </h3>
      <p className="text-sm text-academic-muted">{description}</p>
    </div>
  );
}

export default App;
