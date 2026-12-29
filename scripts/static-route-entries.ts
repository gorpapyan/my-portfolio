import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { studies } from '../src/content/studies.ts';

type Metadata = { title: string; description: string };
const profile = 'Gor Papyan';
const caseMetadata: Record<(typeof studies)[number]['id'], Metadata> = {
  checkout: { title: 'Checkout Idempotency', description: 'How concurrent checkout retries were tested against the API response and the independently verified PostgreSQL order count.' },
  isolation: { title: 'Parallel Test Isolation', description: 'How isolated Playwright workers and test data make repeatable CI runs possible.' },
  events: { title: 'Payment and Event Testing', description: 'How repeated webhook delivery and payment side effects were tested with API and database evidence.' },
  ai: { title: 'Offline AI Evaluation', description: 'How the Quality Engineering Lab evaluates proposed test plans using controlled defects and independent evidence.' },
};
const routes: readonly (readonly [string, Metadata])[] = [
  ['', { title: 'QA Automation Engineer', description: 'Gor Papyan’s QA engineering portfolio from Kapan, Armenia. Playwright, TypeScript, API testing, CI reliability and AI evaluation.' }],
  ['work', { title: 'Work', description: 'Case studies in checkout idempotency, CI isolation, payment events, and offline AI evaluation.' }],
  ['lab', { title: 'Quality Engineering Lab', description: 'Explore the QA Lab’s Playwright integration evidence, controlled defects, and offline evaluation.' }],
  ['blog', { title: 'Engineering Notes', description: 'Notes on test design, API automation, CI reliability, and AI-driven quality engineering.' }],
  ['about', { title: 'About', description: 'Learn about Gor Papyan’s quality engineering background, experience, and approach to test automation.' }],
  ['contact', { title: 'Contact', description: 'Get in touch with Gor Papyan about quality engineering, Playwright automation, and collaboration.' }],
  ...studies.map(({ id }) => [`work/${id}`, caseMetadata[id]] as const),
];

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char] ?? char);

export function staticRouteEntries(homepage: string): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'portfolio-static-route-entries',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const site = new URL(config.base, homepage);
      const outDir = resolve(config.root, config.build.outDir);
      const shell = await readFile(resolve(outDir, 'index.html'), 'utf8');
      const marker = /<!-- portfolio-page-metadata -->[\s\S]*?<!-- \/portfolio-page-metadata -->/;
      if (!marker.test(shell)) {
        throw new Error('Portfolio route metadata marker is missing from the Vite shell');
      }
      const image = escapeHtml(new URL('portrait.png', site).href);

      await Promise.all(routes.map(async ([route, meta]) => {
        const title = escapeHtml(`${profile} | ${meta.title}`);
        const description = escapeHtml(meta.description);
        const url = escapeHtml(new URL(route ? route + '/' : '', site).href);
        const metadata = [
          `<title>${title}</title>`,
          `<meta name="description" content="${description}" />`,
          `<link rel="canonical" href="${url}" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta property="og:url" content="${url}" />`,
          `<meta property="og:image" content="${image}" />`,
          '<meta property="og:image:alt" content="Portrait of Gor Papyan" />',
          '<meta property="og:type" content="website" />',
          '<meta name="twitter:card" content="summary" />',
        ].join('\n    ');
        const output = resolve(outDir, route);
        await mkdir(output, { recursive: true });
        await writeFile(resolve(output, 'index.html'), shell.replace(marker, () => metadata));
      }));
    },
  };
}
