export interface Algorithm {
  id: string;
  name: string;
  description: string;
  pseudocode: string;
  complexity: {
    time: string;
    space: string;
  };
  inputs: Array<{
    name: string;
    type: string;
    description: string;
  }>;
  outputs: Array<{
    name: string;
    type: string;
    description: string;
  }>;
}

export interface GeneratedCode {
  language: string;
  filename: string;
  code: string;
  algorithmId: string;
}

export interface GeneratedTest {
  language: string;
  filename: string;
  code: string;
  testType: 'unit' | 'integration' | 'property';
  algorithmId: string;
}

export interface PaperMetadata {
  title: string;
  authors: string[];
  abstract: string;
  arxivId?: string;
  doi?: string;
  year?: number;
}

export interface PipelineStage {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  progress: number;
  startTime?: Date;
  endTime?: Date;
  output?: string;
}

export interface PaperResult {
  id: string;
  status: 'processing' | 'completed' | 'error';
  metadata: PaperMetadata;
  algorithms: Algorithm[];
  code: GeneratedCode[];
  tests: GeneratedTest[];
  pipeline: PipelineStage[];
  error?: string;
}

export interface UploadResponse {
  id: string;
  message: string;
}

export interface ApiError {
  detail: string;
  status: number;
}
