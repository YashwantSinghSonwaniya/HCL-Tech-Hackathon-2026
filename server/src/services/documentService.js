import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { appendDocument, removeDocument } from './accountService.js';
import { getServiceConfig } from '../utils/servicesConfig.js';

const signatures = {
  'application/pdf': (buffer) => buffer.subarray(0, 5).toString() === '%PDF-',
  'image/jpeg': (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  'image/png': (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
};

const EXTENSIONS = {
  'application/pdf': 'pdf',
  'image/png': 'png',
  'image/jpeg': 'jpg',
};

export async function storeDocument(account, type, file) {
  const service = getServiceConfig(account.service_type);
  if (!service?.acceptedDocumentTypes.includes(type)) {
    const error = new Error('Document type is not accepted for this service');
    error.status = 400;
    throw error;
  }

  const isValidSignature = signatures[file.mimetype]?.(file.buffer);
  if (!isValidSignature) {
    const error = new Error('File content does not match its MIME type');
    error.status = 400;
    throw error;
  }

  await mkdir(env.uploadDir, { recursive: true });
  const storageKey = `${randomUUID()}.${EXTENSIONS[file.mimetype] || 'bin'}`;
  await writeFile(path.resolve(env.uploadDir, storageKey), file.buffer, { flag: 'wx' });

  const metadata = {
    type,
    original_name: file.originalname || storageKey,
    storage_key: storageKey,
    mime: file.mimetype,
    size: file.size,
    sha256: createHash('sha256').update(file.buffer).digest('hex'),
    uploaded_at: new Date().toISOString(),
  };
  return appendDocument(account.account_id, metadata);
}

export async function readDocumentBuffer(storageKey) {
  const safeKey = path.basename(String(storageKey || ''));
  if (!safeKey || safeKey !== storageKey) {
    const error = new Error('Invalid document storage key');
    error.status = 400;
    throw error;
  }
  return readFile(path.resolve(env.uploadDir, safeKey));
}

export async function deleteStoredDocument(accountId, storageKey) {
  const updated = await removeDocument(accountId, storageKey);
  const safeKey = path.basename(String(storageKey || ''));
  if (safeKey && safeKey === storageKey) {
    await unlink(path.resolve(env.uploadDir, safeKey)).catch(() => {});
  }
  return updated;
}
