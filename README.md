# DocCheck AI

Prototype for synthetic banking customer onboarding and KYC. The repository is split into a React client and an Express API. The API owns validation and decision logic; Gemini, when added, will only extract document fields and will never decide whether a document is genuine or approve/reject an application.

## Prerequisites

- Node.js 20+
- PostgreSQL (database work is introduced in a later step)

## Start the scaffold

```sh
npm install
npm run dev
```

The Vite client runs at `http://localhost:5173`; the API runs at `http://localhost:4000`. The API exposes `GET /api/health`.

Copy `server/.env.example` to `server/.env` before configuring secrets in a later step. Never put the Gemini key in the client environment.

## Synthetic data only

Do not use real customer documents or personal information in this prototype. Document readability is not proof of authenticity, and only an employee may approve or reject an application.
