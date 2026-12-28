import { assetUrls } from '../config';

export async function downloadCV(): Promise<void> {
  let blob: Blob;
  try {
    const response = await fetch(assetUrls.cv, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('CV unavailable');
    blob = await response.blob();
    if (await blob.slice(0, 5).text() !== '%PDF-') throw new Error('Invalid PDF');
  } catch {
    // Supabase remains authoritative. Do not serve the empty PDF in the repo root.
    const { portfolioCV } = await import('./portfolioCV');
    blob = portfolioCV();
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'Gor_Papyan_CV.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
