import http from 'node:http';
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { spawn } from 'node:child_process';
import { AboutDataSchema, type AboutData } from '../src/data/cv.schema';
import { documentChanges, documentText } from '../src/admin/documentModel';

const port = Number(process.env.ADMIN_PORT ?? 5656);
const source = 'src/content/about.data.json';
const maxBody = 2 * 1024 * 1024;
let writing = false;

async function readSource() {
  return AboutDataSchema.parse(JSON.parse(await readFile(source, 'utf8')));
}

async function replaceSource(data: AboutData) {
  const temp = await mkdtemp(join(dirname(source), '.about-editor-'));
  try {
    const file = join(temp, 'about.data.json');
    await writeFile(file, documentText(data) + '\n', 'utf8');
    await rename(file, source);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

async function readJson(req: http.IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBody) throw new RangeError('Request body too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
}

async function generateMarkdown() {
  await new Promise<void>((resolve, reject) => {
    const child = spawn('npm', ['run', 'build:cv', '--', '--markdown-only'], { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error('Generation failed')));
  });
}

const server = http.createServer(async (req, res) => {
  function respond(status: number, body?: unknown) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  }

  const origin = req.headers.origin;
  if (origin) {
    if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return respond(403);
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Portfolio-Editor');
  }
  if (req.method === 'OPTIONS') return respond(204);
  if (req.headers['x-portfolio-editor'] !== '1') return respond(403);

  if (req.method === 'GET' && req.url === '/about-data') {
    try { return respond(200, await readSource()); }
    catch { return respond(500); }
  }
  const saving = req.method === 'PUT' && req.url === '/about-data';
  const building = req.method === 'POST' && req.url === '/rebuild-cv';
  if (!saving && !building) return respond(404);
  if (writing) return respond(409);
  writing = true;
  try {
    const current = await readSource();
    const payload = await readJson(req).catch(() => null);
    if (saving) {
      if (typeof payload !== 'object' || !payload || !('data' in payload) || !('previous' in payload)) return respond(400);
      const next = AboutDataSchema.safeParse(payload.data);
      const previous = AboutDataSchema.safeParse(payload.previous);
      if (!next.success || !previous.success) return respond(400);
      if (!documentChanges(current, next.data).length) return respond(204);
      if (documentChanges(current, previous.data).length) return respond(409);
      await replaceSource(next.data);
    } else {
      const expected = AboutDataSchema.safeParse(payload);
      if (!expected.success) return respond(400);
      if (documentChanges(current, expected.data).length) return respond(409);
      await generateMarkdown();
    }
    return respond(204);
  } catch {
    return respond(500);
  } finally {
    writing = false;
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('Local About data helper listening on http://127.0.0.1:' + port);
});
