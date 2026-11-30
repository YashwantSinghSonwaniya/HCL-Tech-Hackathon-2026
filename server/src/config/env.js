import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverRoot = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));

function resolveDatabaseUrl(rawUrl) {
  const value = (rawUrl || '').trim();
  if (!value) {
    return `file:${path.join(serverRoot, 'local.db').replace(/\\/g, '/')}`;
  }
  if (value.startsWith('file:')) {
    const rawPath = value.slice(5);
    const resolved = path.isAbsolute(rawPath) ? rawPath : path.resolve(serverRoot, rawPath);
    return `file:${resolved.replace(/\\/g, '/')}`;
  }
  return value;
}

const clientUrls = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

const geminiModels = (
  process.env.GEMINI_MODELS
  || process.env.GEMINI_MODEL
  || 'gemini-2.5-flash,gemini-2.0-flash,gemini-1.5-flash,gemini-2.5-flash-lite'
)
  .split(',')
  .map((model) => model.trim())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 4000,
  tursoDatabaseUrl: resolveDatabaseUrl(process.env.TURSO_DATABASE_URL),
  tursoAuthToken: process.env.TURSO_AUTH_TOKEN || undefined,
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModels,
  mockGemini: process.env.MOCK_GEMINI === 'true',
  clientUrls,
  uploadDir: path.resolve(serverRoot, process.env.UPLOAD_DIR || './uploads'),
};
