# DocCheck AI

Scaffold for a synthetic-data-only banking onboarding and KYC prototype. This step contains server infrastructure, client navigation placeholders, and no authentication or onboarding features.

## Requirements

- Node.js 20+
- PostgreSQL

## Setup

1. Create a PostgreSQL database for local development.
2. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`.
3. Copy `client/.env.example` to `client/.env`.
4. Install dependencies and start both apps from the repository root:

   ```sh
   npm install
   npm run dev
   ```

5. Apply the schema and load synthetic demo records:

   ```sh
   npm run migrate
   npm run seed
   ```

The Vite client is at `http://localhost:5173` and the API is at `http://localhost:4000`. `GET /api/health` checks the API and database connection.

For a production client build, run `npm run build`.

Keep all prototype data synthetic. The Gemini key belongs only in the server environment; never expose it through the client.
