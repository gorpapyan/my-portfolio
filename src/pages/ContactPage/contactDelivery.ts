import { useSyncExternalStore } from 'react';
import emailjs from '@emailjs/browser';
import { z } from 'zod';
import type { ContactFormData } from '../../lib/schemas/contactSchema';

const storageKey = 'portfolio-contact-draft-v1';
const blank: ContactFormData = { from_name: '', from_email: '', message: '' };
const savedDraft = z.object({
  draft: z.object({ from_name: z.string().max(100), from_email: z.string().max(255), message: z.string().max(2000) }),
  phase: z.enum(['draft', 'sending', 'rejected', 'uncertain']),
});

type Phase = 'draft' | 'sending' | 'rejected' | 'uncertain' | 'sent';
type Delivery = { draft: ContactFormData; phase: Phase };

function restore(): Delivery {
  try {
    const parsed = savedDraft.safeParse(JSON.parse(window.sessionStorage.getItem(storageKey) ?? 'null'));
    if (parsed.success) {
      return { draft: parsed.data.draft, phase: parsed.data.phase === 'sending' ? 'uncertain' : parsed.data.phase };
    }
  } catch {
    // Storage may be unavailable. The in-memory draft still survives route changes.
  }
  return { draft: blank, phase: 'draft' };
}

let current = restore();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function update(next: Delivery) {
  current = next;
  try {
    if (Object.values(next.draft).some(Boolean)) window.sessionStorage.setItem(storageKey, JSON.stringify(next));
    else window.sessionStorage.removeItem(storageKey);
  } catch {
    // Persistence is best effort when browser storage is blocked.
  }
  listeners.forEach(listener => listener());
}

export function useContactDraft() {
  return useSyncExternalStore(subscribe, () => current);
}

export function editContactDraft(field: keyof ContactFormData, value: string) {
  if (current.phase === 'sending' || current.phase === 'sent') return;
  update({ draft: { ...current.draft, [field]: value }, phase: current.phase === 'uncertain' ? 'uncertain' : 'draft' });
}

export function resetContactDraft() {
  if (current.phase !== 'sending') update({ draft: blank, phase: 'draft' });
}

function wasRejected(error: unknown) {
  const status = typeof error === 'object' && error ? Number((error as { status?: unknown }).status) : 0;
  // A timeout, network error or gateway failure can occur after acceptance.
  return status >= 400 && status < 500 && status !== 408 && status !== 499;
}

export async function deliverContact(data: ContactFormData, record: (data: ContactFormData) => Promise<void>) {
  if (current.phase === 'sending' || current.phase === 'sent') return;
  update({ ...current, phase: 'sending' });
  let timer: number | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => reject(new Error('Email acceptance timed out')), 15000);
    });
    const request = emailjs.send('service_cphipqq', 'template_nfqpjze', data, { publicKey: 'jAUnep12KdGWp6a-W' });
    const response = await Promise.race([request, deadline]);
    if (response.status !== 200 || response.text.trim() !== 'OK') {
      update({ ...current, phase: 'uncertain' });
      return;
    }
  } catch (error) {
    update({ ...current, phase: wasRejected(error) ? 'rejected' : 'uncertain' });
    return;
  } finally {
    window.clearTimeout(timer);
  }
  update({ draft: blank, phase: 'sent' });
  // Email acceptance is final for this attempt. Logging can fail independently.
  void record(data).catch(error => console.warn('Failed to log contact submission:', error));
}
