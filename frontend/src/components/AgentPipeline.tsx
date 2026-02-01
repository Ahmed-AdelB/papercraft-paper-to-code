import { motion } from 'framer-motion';
import {
  FileSearch,
  Cpu,
  Code2,
  TestTube,
  CheckCircle2,
  Loader2,
  Circle,
  AlertCircle,
} from 'lucide-react';
import { PipelineStage } from '../types';

interface AgentPipelineProps {
  stages: PipelineStage[];
}

const stageIcons = {
  parse: FileSearch,
  extract: Cpu,
  generate: Code2,
  test: TestTube,
};

const stageLabels = {
  parse: 'Parse Paper',
  extract: 'Extract Algorithms',
  generate: 'Generate Code',
  test: 'Generate Tests',
};

const stageDescriptions = {
  parse: 'Reading and parsing the PDF document',
  extract: 'Identifying algorithms, pseudocode, and complexity',
  generate: 'Creating implementation in target language',
  test: 'Generating unit and property-based tests',
};

export default function AgentPipeline({ stages }: AgentPipelineProps) {
  // Default stages if not provided
  const defaultStages: PipelineStage[] = [
    { id: 'parse', name: 'Parse Paper', description: '', status: 'pending', progress: 0 },
    { id: 'extract', name: 'Extract Algorithms', description: '', status: 'pending', progress: 0 },
    { id: 'generate', name: 'Generate Code', description: '', status: 'pending', progress: 0 },
    { id: 'test', name: 'Generate Tests', description: '', status: 'pending', progress: 0 },
  ];

  const displayStages = stages.length > 0 ? stages : defaultStages;

  const getStatusIcon = (status: PipelineStage['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const getStageStyles = (status: PipelineStage['status']) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'running':
        return 'border-primary-300 bg-primary-50 stage-pulse';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-white';
    }
  };

  const calculateDuration = (stage: PipelineStage) => {
    if (!stage.startTime) return null;
    const end = stage.endTime ? new Date(stage.endTime) : new Date();
    const start = new Date(stage.startTime);
    const duration = Math.round((end.getTime() - start.getTime()) / 1000);
    return `${duration}s`;
  };

  return (
    <div className="paper-card p-6">
      <h3 className="text-lg font-serif font-semibold text-academic-ink mb-6">
        Processing Pipeline
      </h3>

      <div className="relative">
        {/* Connection Line */}
        <div className="absolute top-8 left-8 right-8 h-0.5 bg-gray-200 hidden md:block" />

        {/* Stages */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {displayStages.map((stage, index) => {
            const StageIcon =
              stageIcons[stage.id as keyof typeof stageIcons] || FileSearch;
            const label =
              stageLabels[stage.id as keyof typeof stageLabels] || stage.name;
            const description =
              stageDescriptions[stage.id as keyof typeof stageDescriptions] ||
              stage.description;

            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {/* Stage Card */}
                <div
                  className={`relative z-10 p-4 rounded-lg border-2 transition-all duration-300 ${getStageStyles(
                    stage.status
                  )}`}
                >
                  {/* Icon and Status */}
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        stage.status === 'completed'
                          ? 'bg-green-100 text-green-600'
                          : stage.status === 'running'
                          ? 'bg-primary-100 text-primary-600'
                          : stage.status === 'error'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      <StageIcon className="w-5 h-5" />
                    </div>
                    {getStatusIcon(stage.status)}
                  </div>

                  {/* Label */}
                  <h4
                    className={`font-medium mb-1 ${
                      stage.status === 'pending'
                        ? 'text-gray-400'
                        : 'text-academic-ink'
                    }`}
                  >
                    {label}
                  </h4>

                  {/* Description */}
                  <p className="text-xs text-academic-muted line-clamp-2">
                    {description}
                  </p>

                  {/* Progress Bar */}
                  {stage.status === 'running' && (
                    <div className="mt-3">
                      <div className="h-1.5 bg-primary-100 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-primary-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${stage.progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <p className="text-xs text-primary-600 mt-1">
                        {stage.progress}% complete
                      </p>
                    </div>
                  )}

                  {/* Duration */}
                  {(stage.status === 'completed' || stage.status === 'running') && (
                    <div className="mt-2">
                      <span className="text-xs text-academic-muted">
                        {calculateDuration(stage)}
                      </span>
                    </div>
                  )}

                  {/* Output Preview */}
                  {stage.output && stage.status === 'completed' && (
                    <div className="mt-3 p-2 bg-white rounded border border-gray-200">
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {stage.output}
                      </p>
                    </div>
                  )}
                </div>

                {/* Connector Arrow (Mobile) */}
                {index < displayStages.length - 1 && (
                  <div className="flex justify-center my-2 md:hidden">
                    <svg
                      className="w-6 h-6 text-gray-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                      />
                    </svg>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Agent Info */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium">
              <Cpu className="w-3 h-3" />
              Claude Agent
            </span>
            <span className="text-academic-muted">Processing with AI</span>
          </div>
          <div className="text-academic-muted">
            {displayStages.filter((s) => s.status === 'completed').length} of{' '}
            {displayStages.length} stages complete
          </div>
        </div>
      </div>
    </div>
  );
}
