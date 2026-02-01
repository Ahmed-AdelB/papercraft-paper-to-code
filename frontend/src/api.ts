import axios, { AxiosError } from 'axios';
import { PaperResult, UploadResponse, ApiError } from './types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Error handler
const handleApiError = (error: AxiosError<ApiError>): never => {
  if (error.response) {
    throw new Error(error.response.data?.detail || `API Error: ${error.response.status}`);
  } else if (error.request) {
    throw new Error('Network error: Unable to reach the server');
  } else {
    throw new Error(error.message || 'An unexpected error occurred');
  }
};

// Upload a paper (PDF or arXiv ID)
export const uploadPaper = async (
  file?: File,
  arxivId?: string
): Promise<UploadResponse> => {
  try {
    const formData = new FormData();

    if (file) {
      formData.append('file', file);
    }

    if (arxivId) {
      formData.append('arxiv_id', arxivId);
    }

    const response = await api.post<UploadResponse>('/papers', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError<ApiError>);
  }
};

// Get paper processing status
export const getPaperStatus = async (paperId: string): Promise<PaperResult> => {
  try {
    const response = await api.get<PaperResult>(`/papers/${paperId}`);
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError<ApiError>);
  }
};

// Get generated code for a paper
export const getGeneratedCode = async (paperId: string): Promise<PaperResult> => {
  try {
    const response = await api.get<PaperResult>(`/papers/${paperId}/code`);
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError<ApiError>);
  }
};

// Run demo with sample paper
export const runDemo = async (): Promise<UploadResponse> => {
  try {
    const response = await api.post<UploadResponse>('/demo');
    return response.data;
  } catch (error) {
    return handleApiError(error as AxiosError<ApiError>);
  }
};

// Poll for status updates
export const pollPaperStatus = (
  paperId: string,
  onUpdate: (result: PaperResult) => void,
  onComplete: (result: PaperResult) => void,
  onError: (error: Error) => void,
  intervalMs: number = 2000
): (() => void) => {
  let isPolling = true;

  const poll = async () => {
    while (isPolling) {
      try {
        const result = await getPaperStatus(paperId);
        onUpdate(result);

        if (result.status === 'completed') {
          onComplete(result);
          break;
        }

        if (result.status === 'error') {
          onError(new Error(result.error || 'Processing failed'));
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, intervalMs));
      } catch (error) {
        onError(error as Error);
        break;
      }
    }
  };

  poll();

  // Return cleanup function
  return () => {
    isPolling = false;
  };
};

export default api;
