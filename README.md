# DocCheck AI

Synthetic-data banking onboarding and KYC verification prototype built with React + Vite, Express, `@libsql/client` (local SQLite `local.db` or Turso), and Google Gemini document extraction.

## Requirements

- Node.js 20+
- A server-side `GEMINI_API_KEY` in `server/.env` (optional for browsing the Employee Dashboard or saving customer drafts; required when running Gemini document comparison)

## Setup & Run

1. Configure `server/.env` (already initialized from `server/.env.example`):
   - `TURSO_DATABASE_URL=file:local.db` (zero-config local libSQL database, or set a Turso URL + `TURSO_AUTH_TOKEN`)
   - `GEMINI_API_KEY=your-gemini-api-key`
2. Apply schema and load synthetic demo history:

   ```sh
   npm run migrate
   npm run seed
   ```

3. Start both the API (`http://localhost:4000`) and Vite client (`http://localhost:5173`):

   ```sh
   npm run dev
   ```

4. Build client for production:

   ```sh
   npm run build
   ```

## Team of 4 — Independent Commit Split

The codebase is organized into 4 non-overlapping feature slices so each teammate can commit their own section cleanly:

1. **Member 1 — Database, Config & Core Account Persistence**
   - Files: `server/package.json`, `server/.env.example`, `server/config/services.json`, `server/migrations/`, `server/scripts/`, `server/src/config/`, `server/src/db/`, `server/src/schemas/`, `server/src/services/accountService.js`, `server/src/services/healthService.js`
   - Commit command:
     `git add server/package.json server/.env.example server/config server/migrations server/scripts server/src/config server/src/db server/src/schemas server/src/services/accountService.js server/src/services/healthService.js`

2. **Member 2 — Gemini AI Extraction & Comparison Engine**
   - Files: `server/src/services/geminiService.js`, `server/src/services/comparisonService.js`, `server/src/services/documentService.js`, `server/src/controllers/verificationController.js`, `server/src/routes/verificationRoutes.js`
   - Commit command:
     `git add server/src/services/geminiService.js server/src/services/comparisonService.js server/src/services/documentService.js server/src/controllers/verificationController.js server/src/routes/verificationRoutes.js`

3. **Member 3 — Customer Portal & Account Input/Upload API**
   - Files: `client/src/features/customer/`, `server/src/controllers/accountController.js`, `server/src/routes/accountRoutes.js`
   - Commit command:
     `git add client/src/features/customer server/src/controllers/accountController.js server/src/routes/accountRoutes.js`

4. **Member 4 — Employee Dashboard, Full Audit History & Vendor-Desk UI**
   - Files: `client/index.html`, `client/src/styles.css`, `client/src/App.jsx`, `client/src/api/`, `client/src/components/`, `client/src/features/landing/`, `client/src/features/employee/`, `server/src/controllers/employeeController.js`, `server/src/routes/employeeRoutes.js`, `server/src/services/employeeService.js`, `server/src/routes/index.js`, `server/src/middleware/errorHandler.js`, `server/src/app.js`
   - Commit command:
     `git add client/index.html client/src/styles.css client/src/App.jsx client/src/api client/src/components client/src/features/landing client/src/features/employee server/src/controllers/employeeController.js server/src/routes/employeeRoutes.js server/src/services/employeeService.js server/src/routes/index.js server/src/middleware/errorHandler.js server/src/app.js`

Keep all prototype data synthetic. Never commit `.env` files or real customer PII.
