import { createHash } from 'node:crypto';
import { expect, type Download } from '@playwright/test';
import { cvEditions } from '../src/content/cvEditions';
import { portfolioCV } from '../src/lib/utils/portfolioCV';

// M0.4's signed-out capture differs from the compact edition only in these two
// metadata fields. Assert the independent capture hash before serving the fixture.
export async function publishedFixture() {
  const bytes = Buffer.from(await portfolioCV().arrayBuffer());
  const hosted = Buffer.from(bytes.toString('latin1')
    .replace(/D:\d{14}[+-]\d{2}'\d{2}'/, "D:20261229141042+04'00'")
    .replace(/<[A-F0-9]{32}>/g, '<CDC1FD3F0388C11EDD827C66927CFCA9>'), 'latin1');
  expect(createHash('sha256').update(hosted).digest('hex')).toBe(
    '14e27e2a7f37d27cddf43e02738227f9994d24109350ce0bb7f7617988c48b31',
  );
  return hosted;
}

export async function expectPDF(file: Download, edition: keyof typeof cvEditions) {
  expect(file.suggestedFilename()).toBe(cvEditions[edition].name);
  const chunks = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBe(cvEditions[edition].bytes);
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(cvEditions[edition].sha256);
}
