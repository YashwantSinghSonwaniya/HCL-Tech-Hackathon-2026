import { ZodError } from 'zod';
import multer from 'multer';

// Central API error response: expose validation details, but hide internal errors.
export function errorHandler(error, _request, response, _next) {
  if (error instanceof ZodError) {
    return response.status(400).json({
      error: 'Invalid request',
      issues: error.issues.map(({ path, message }) => ({ path, message })),
    });
  }

  if (error instanceof multer.MulterError) {
    return response.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'File exceeds the 5 MB limit' : error.message });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return response.status(status).json({ error: status === 404 ? 'Not found' : 'Internal server error' });
}
