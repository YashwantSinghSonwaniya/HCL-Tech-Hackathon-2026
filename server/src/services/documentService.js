import { createHash, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { appendDocument } from './accountService.js';
import { getServiceConfig } from '../utils/servicesConfig.js';

const signatures = {
  'application/pdf': (buffer) => buffer.subarray(0, 5).toString() === '%PDF-',
  'image/jpeg': (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  'image/png': (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
};

export async function storeDocument(account, type, file) {
  const service = getServiceConfig(account.service_type);
  if (!service.acceptedDocumentTypes.includes(type)) {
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
  const storageKey = `${randomUUID()}.${file.mimetype === 'application/pdf' ? 'pdf' : file.mimetype === 'image/png' ? 'png' : 'jpg'}`;
  await writeFile(path.resolve(env.uploadDir, storageKey), file.buffer, { flag: 'wx' });
  const metadata = {
    type,
    storage_key: storageKey,
    mime: file.mimetype,
    size: file.size,
    sha256: createHash('sha256').update(file.buffer).digest('hex'),
  };
  return appendDocument(account.account_id, metadata);
}
