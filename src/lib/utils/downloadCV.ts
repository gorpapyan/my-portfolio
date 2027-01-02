import { assetUrls } from '../config';
import { compactApproved, cvEditions, type Edition } from '../../content/cvEditions';

export const compactAvailable = compactApproved(
  cvEditions.hosted.sha256, cvEditions.compact.sha256, import.meta.env.VITE_CV_COMPACT_SHA256,
);

export class InvalidCV extends Error {}

async function publishedPDF(signal: AbortSignal) {
  const response = await fetch(assetUrls.cv, { signal, cache: 'no-store' });
  if (response.status !== 200) throw new Error('CV unavailable');
  if (response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/pdf') {
    throw new InvalidCV();
  }
  return response.blob();
}

async function compactPDF() {
  if (!compactAvailable) throw new InvalidCV();
  const { portfolioCV } = await import('./portfolioCV');
  return portfolioCV();
}

export async function downloadCV(edition: Edition, signal: AbortSignal): Promise<void> {
  const expected = cvEditions[edition];
  const blob = await (edition === 'hosted' ? publishedPDF(signal) : compactPDF());
  if (blob.size !== expected.bytes || !globalThis.crypto?.subtle) throw new InvalidCV();

  // Match the entire reviewed file, including the trailer and document metadata.
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (hex !== expected.sha256) throw new InvalidCV();

  // Neither a dynamic import nor a digest can be interrupted by aborting fetch.
  signal.throwIfAborted();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = expected.name;
  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
