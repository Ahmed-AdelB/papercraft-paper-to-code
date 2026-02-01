import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  HardDrive,
  ArrowRight,
  ArrowLeft,
  Bookmark,
} from 'lucide-react';
import { Algorithm } from '../types';

interface AlgorithmCardProps {
  algorithm: Algorithm;
  isSelected: boolean;
  onSelect: () => void;
}

export default function AlgorithmCard({
  algorithm,
  isSelected,
  onSelect,
}: AlgorithmCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Format complexity with LaTeX-style notation
  const formatComplexity = (complexity: string) => {
    // Replace common patterns with styled versions
    return complexity
      .replace(/O\((.*?)\)/g, '<span class="text-primary-600 font-semibold">O</span>(<span class="italic">$1</span>)')
      .replace(/\\Theta\((.*?)\)/g, '<span class="text-primary-600 font-semibold">&Theta;</span>(<span class="italic">$1</span>)')
      .replace(/\\Omega\((.*?)\)/g, '<span class="text-primary-600 font-semibold">&Omega;</span>(<span class="italic">$1</span>)')
      .replace(/n\^(\d+)/g, 'n<sup>$1</sup>')
      .replace(/log/g, '<span class="font-normal">log</span>');
  };

  return (
    <motion.div
      layout
      className={`paper-card overflow-hidden transition-all duration-200 ${
        isSelected ? 'ring-2 ring-primary-500 ring-offset-2' : ''
      }`}
    >
      {/* Header */}
      <div
        className="p-6 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-serif font-bold text-academic-ink">
                {algorithm.name}
              </h3>
              {isSelected && (
                <span className="badge badge-purple">
                  <Bookmark className="w-3 h-3 mr-1" />
                  Selected
                </span>
              )}
            </div>
            <p className="text-academic-muted">{algorithm.description}</p>
          </div>

          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>

        {/* Complexity Badges */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
            <Clock className="w-4 h-4 text-primary-500" />
            <span className="text-sm text-gray-600">Time:</span>
            <span
              className="algorithm-complexity"
              dangerouslySetInnerHTML={{
                __html: formatComplexity(algorithm.complexity.time),
              }}
            />
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
            <HardDrive className="w-4 h-4 text-primary-500" />
            <span className="text-sm text-gray-600">Space:</span>
            <span
              className="algorithm-complexity"
              dangerouslySetInnerHTML={{
                __html: formatComplexity(algorithm.complexity.space),
              }}
            />
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-gray-100"
          >
            <div className="p-6 space-y-6">
              {/* Inputs and Outputs */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Inputs */}
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                    <ArrowRight className="w-4 h-4 text-green-500" />
                    Inputs
                  </h4>
                  <div className="space-y-2">
                    {algorithm.inputs.map((input, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-green-50 rounded-lg"
                      >
                        <code className="text-sm font-mono text-green-700 bg-green-100 px-2 py-0.5 rounded">
                          {input.name}
                        </code>
                        <div className="flex-1">
                          <span className="text-xs text-green-600 font-medium">
                            {input.type}
                          </span>
                          <p className="text-sm text-gray-600 mt-0.5">
                            {input.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Outputs */}
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                    <ArrowLeft className="w-4 h-4 text-blue-500" />
                    Outputs
                  </h4>
                  <div className="space-y-2">
                    {algorithm.outputs.map((output, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg"
                      >
                        <code className="text-sm font-mono text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                          {output.name}
                        </code>
                        <div className="flex-1">
                          <span className="text-xs text-blue-600 font-medium">
                            {output.type}
                          </span>
                          <p className="text-sm text-gray-600 mt-0.5">
                            {output.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pseudocode */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Pseudocode
                </h4>
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-sm font-mono text-gray-100 whitespace-pre-wrap">
                    {algorithm.pseudocode}
                  </pre>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect();
                  }}
                  className={`btn-primary ${
                    isSelected
                      ? 'bg-primary-700'
                      : ''
                  }`}
                >
                  {isSelected ? 'Currently Selected' : 'Select Algorithm'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
