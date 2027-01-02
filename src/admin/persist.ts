import { AboutDataSchema, type AboutData } from '../data/cv.schema';
import { documentText } from './documentModel';

const DEV_ENDPOINT = 'http://127.0.0.1:5656';
export const MAX_DOCUMENT_BYTES = 512 * 1024;
export const localDocumentTools = import.meta.env.DEV;

export class DocumentOperationError extends Error {
  constructor(public readonly status = 0) {
    super('Document operation failed');
  }
}

async function request(path: string, signal: AbortSignal, options?: RequestInit) {
  if (!localDocumentTools) throw new DocumentOperationError(403);
  const response = await fetch(DEV_ENDPOINT + path, { ...options, signal,
    headers: { 'X-Portfolio-Editor': '1', ...(options?.headers ?? {}) } });
  if (!response.ok) throw new DocumentOperationError(response.status);
  return response;
}

export async function readAboutData(signal: AbortSignal) {
  const response = await request('/about-data', signal);
  return AboutDataSchema.parse(await response.json());
}

export async function saveAboutData(data: AboutData, previous: AboutData) {
  await request('/about-data', AbortSignal.timeout(8000), {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, previous }),
  });
}

export async function rebuildCv(saved: AboutData) {
  await request('/rebuild-cv', AbortSignal.timeout(30000), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: documentText(saved),
  });
}

export function exportAboutData(data: AboutData) {
  const blob = new Blob([documentText(data) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = 'about.data.json';
    link.click();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function copyAboutData(data: AboutData) {
  return navigator.clipboard.writeText(documentText(data));
}

export async function readDocumentFile(file: File) {
  if (file.size > MAX_DOCUMENT_BYTES) throw new DocumentOperationError(413);
  return file.text();
}
