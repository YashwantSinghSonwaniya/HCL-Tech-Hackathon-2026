import cors from 'cors';
import express from 'express';
import { ZodError } from 'zod';

export const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'doccheck-api' });
});

app.use((_request, _response, next) => {
  const error = new Error('Route not found');
  error.status = 404;
  next(error);
});

// Keep API errors in one place and avoid returning internal details to clients.
app.use((error, _request, response, _next) => {
  if (error instanceof ZodError) {
    return response.status(400).json({
      error: 'Invalid request',
      issues: error.issues.map(({ path, message }) => ({ path, message })),
    });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return response.status(status).json({ error: status === 404 ? 'Not found' : 'Internal server error' });
});
