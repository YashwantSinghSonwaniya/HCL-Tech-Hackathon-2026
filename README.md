# DocCheck AI
### AI-Powered KYC Document Verification and Customer Onboarding Platform

DocCheck AI is an AI-powered document verification platform designed to simplify and improve the customer onboarding process. It uses Google's Gemini multimodal AI to extract structured information from uploaded KYC documents and compares that information with the details submitted by customers.

The platform helps identify missing information, mismatched fields, document inconsistencies and verification requirements. It also provides an employee dashboard where reviewers can examine application details, inspect AI verification results and record their final decisions.

---

## Problem Statement

During customer onboarding, employees often need to manually compare customer-entered information with details available in supporting identity documents. This process can be time-consuming and may lead to overlooked inconsistencies, repeated verification work and delays in onboarding.

Customers may also submit incomplete information or documents containing details that differ from their application.

DocCheck AI addresses this problem through AI-assisted document information extraction, automated field comparison and an employee review workflow.

## Our Solution

DocCheck AI provides a unified platform that connects customer application submission, document processing, AI-based information extraction, automated comparison and employee review.

The customer enters personal information and uploads the required KYC documents. Gemini AI extracts relevant fields from the documents and returns structured data. The backend compares the extracted information with the customer-submitted information using field-specific validation and comparison algorithms.

The system generates field-level verification results, identifies inconsistencies and recommends an appropriate application status. Employees can then inspect the application and record their decisions through the employee dashboard.

---

## Key Features

### 1. Customer Onboarding Portal

- Customer registration and KYC application creation.
- Selection of banking services such as Savings Account and Current Account.
- Collection of personal and identity information.
- Form validation for important customer fields.
- Support for saving and resuming an existing application using its Account ID.
- Display of application ID and current status.

### 2. KYC Document Upload

Customers can upload supporting documents associated with their application.

Supported document categories:

- PAN Card
- Aadhaar
- Address Proof

Supported file formats:

- PDF
- JPG / JPEG
- PNG

The backend validates the uploaded file type and file size before storing the document.

### 3. Gemini AI Document Information Extraction

DocCheck AI integrates Google's Gemini API to understand uploaded document images and PDFs and extract structured information.

The extraction process identifies:

- Full Name
- Date of Birth
- PAN Number
- Aadhaar Number
- Address
- City
- State
- PIN Code
- Detected Document Type

Gemini returns structured JSON data, which is processed by the backend.

The extraction process also:

- Processes uploaded documents individually.
- Associates extracted fields with their source documents.
- Combines information from multiple uploaded documents.
- Uses a configurable list of Gemini models.
- Retries selected temporary API failures.
- Handles missing or unreadable information without inventing values.

### 4. Automated Data Comparison

The backend compares customer-entered information against information extracted by Gemini.

Comparison techniques include:

- Text normalization.
- Case and whitespace normalization.
- Levenshtein distance-based text similarity.
- Exact comparison for PAN numbers.
- Aadhaar number comparison, including masked Aadhaar handling.
- Date normalization and comparison.
- PIN code validation.
- Address similarity comparison.

Each field receives an individual verification result.

| Result | Meaning |
|---|---|
| MATCH | Customer input matches document information |
| PARTIAL | Information is similar but requires further review |
| MISMATCH | Customer input differs from extracted information |
| MISSING | Information is present in the document but absent from the customer form |
| NOT_EXTRACTED | Information could not be extracted from the uploaded document |

The system generates explanations for the comparison results so employees can understand why a particular field was flagged.

### 5. Verification Pipeline

The platform organizes verification into four stages.

**Stage 1 – Document Completeness**

Checks whether all mandatory documents have been submitted and whether core customer information is provided.

**Stage 2 – Gemini AI Extraction**

Processes uploaded documents and checks whether relevant information can be extracted.

**Stage 3 – Customer and Document Comparison**

Compares the submitted customer details against Gemini-extracted information and identifies matching, partial, missing and mismatching fields.

**Stage 4 – Format and Reference Checks**

Performs format checks for PAN and Aadhaar information and checks applicable records against the synthetic reference dataset.

### 6. Application Status and Verification Results

The backend generates an overall verification result and recommended application status based on the verification checks.

| Overall Result | Recommended Status | Meaning |
|---|---|---|
| PASS | APPROVED | Verification checks passed |
| REVIEW_NEEDED | PENDING_REVIEW | Items require employee examination |
| FAIL | ACTION_REQUIRED | Mismatches or required information need attention |

The customer portal displays the verification outcome and relevant field-level explanations.

### 7. Employee Dashboard

The employee dashboard provides an overview of customer onboarding applications.

Dashboard features include:

- Total application count.
- Approved application count.
- Pending review count.
- Action required count.
- Rejected application count.
- Application outcome visualisation.
- Status-based application filtering.
- Search by customer and application information.
- Newest-first and oldest-first sorting.
- CSV export of the displayed application list.
- Full application activity and audit history.

### 8. Application Review and Employee Decisions

Employees can open an individual application to examine its complete verification information.

The application detail page provides:

- Customer application information.
- Customer-entered details.
- Gemini-extracted document information.
- Field-wise comparison results.
- Match and mismatch explanations.
- Source document information.
- Verification pipeline checks.
- Uploaded document metadata.
- Application review history.
- Synthetic Aadhaar reference information, where applicable.
- Original customer submission in JSON format.

Employees can record one of the following decisions:

- APPROVED
- REJECTED
- MORE_INFO_REQUESTED

A reviewer name and decision note are recorded with the decision. The application status and review history are updated accordingly.

### 9. Audit History

DocCheck AI maintains an application activity history containing events associated with customer submissions, Gemini verification and employee decisions.

The timeline displays:

- Event description.
- Activity actor.
- Event timestamp.
- Associated application.
- Current status.

This provides employees with a chronological view of the application's processing journey.

---

## Application Workflow

```text
                 CUSTOMER PORTAL
                       |
                       v
             Select Banking Service
                       |
                       v
            Enter Customer KYC Details
                       |
                       v
              Upload KYC Documents
                       |
                       v
                Start Verification
                       |
                       v
                 EXPRESS API
                       |
                       v
                 GEMINI AI
                       |
                       v
          Extract Structured Information
                       |
                       v
             Merge Extracted Fields
                       |
                       v
             BACKEND COMPARISON
                       |
             +---------+---------+
             |                   |
             v                   v
      Field Comparison     Verification Checks
             |                   |
             +---------+---------+
                       |
                       v
             Generate Verification
                 Result and
             Recommended Status
                       |
                       v
                 DATABASE
                       |
                       v
              EMPLOYEE DASHBOARD
                       |
             +---------+---------+
             |         |         |
             v         v         v
          Approve   Reject    Request More
                               Information
```

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | Customer portal and employee dashboard |
| Build Tool | Vite | Frontend development and production build |
| Styling | CSS3 and Tailwind CSS configuration | Responsive user interface and styling |
| Routing | React Router DOM | Navigation between application pages |
| HTTP Client | Axios | Frontend-to-backend communication |
| Backend | Node.js | Server-side JavaScript runtime |
| API Framework | Express.js | REST API development |
| AI Integration | Google Gemini API | Multimodal document understanding and information extraction |
| Database | libSQL / SQLite | Application and verification data storage |
| Cloud Database Option | Turso | Hosted libSQL database |
| File Upload | Multer | Document upload handling |
| Validation | Zod | Request and customer information validation |
| Security Middleware | Helmet, CORS and Express Rate Limit | API security headers, cross-origin configuration and request limiting |

---

## System Architecture

DocCheck AI follows a modular frontend-backend architecture.

### Frontend

The React frontend is divided into customer-facing and employee-facing features.

Customer-facing pages:
- Landing Page
- Customer Portal
- Customer Details
- Document Upload
- Verification Results

Employee-facing pages:
- Employee Dashboard
- Application Details
- Field Comparison
- Verification Pipeline
- Application History
- Employee Decision Interface

### Backend

The Express backend follows a modular structure with separate routes, controllers, services, middleware, database configuration and validation schemas.

Main backend responsibilities:

- Customer account management.
- Document upload and storage.
- Gemini API integration.
- Structured information extraction.
- Customer-data comparison.
- Verification result generation.
- Employee application management.
- Employee decision recording.
- Database persistence.

### Database

The application uses libSQL, which supports local SQLite storage and remote Turso database hosting.

The main database tables are:

**accounts**

Stores application IDs, customer-submitted information, service type, application status, uploaded document metadata, extracted information, verification results and review history.

**aadhaar_records**

Stores synthetic reference records used for demonstration and reference comparison.

---

## Project Structure

```text
DocCheck-AI/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── http.js
│   │   │
│   │   ├── components/
│   │   │   ├── ComparisonTable.jsx
│   │   │   ├── HistoryTimeline.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── VerificationStages.jsx
│   │   │
│   │   ├── features/
│   │   │   ├── customer/
│   │   │   │   ├── CustomerPortalPage.jsx
│   │   │   │   ├── CustomerDetailsStep.jsx
│   │   │   │   ├── DocumentUploadStep.jsx
│   │   │   │   ├── ServiceAndResumeStep.jsx
│   │   │   │   ├── VerificationResultStep.jsx
│   │   │   │   ├── customerApi.js
│   │   │   │   └── sampleCustomers.js
│   │   │   │
│   │   │   ├── employee/
│   │   │   │   ├── EmployeeDashboardPage.jsx
│   │   │   │   ├── ApplicationDetailPage.jsx
│   │   │   │   └── employeeApi.js
│   │   │   │
│   │   │   └── landing/
│   │   │       └── LandingPage.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── services.json
│   │
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   │
│   ├── scripts/
│   │   ├── migrate.js
│   │   ├── seed.js
│   │   └── test-gemini.js
│   │
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── accountController.js
│   │   │   ├── employeeController.js
│   │   │   ├── healthController.js
│   │   │   ├── serviceController.js
│   │   │   └── verificationController.js
│   │   │
│   │   ├── db/
│   │   │   └── client.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   ├── notFound.js
│   │   │   └── validate.js
│   │   │
│   │   ├── routes/
│   │   │   ├── accountRoutes.js
│   │   │   ├── employeeRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   ├── serviceRoutes.js
│   │   │   ├── verificationRoutes.js
│   │   │   └── index.js
│   │   │
│   │   ├── schemas/
│   │   │   └── accountSchemas.js
│   │   │
│   │   ├── services/
│   │   │   ├── accountService.js
│   │   │   ├── comparisonService.js
│   │   │   ├── documentService.js
│   │   │   ├── employeeService.js
│   │   │   ├── geminiService.js
│   │   │   └── healthService.js
│   │   │
│   │   ├── utils/
│   │   │   ├── accountId.js
│   │   │   ├── asyncHandler.js
│   │   │   └── servicesConfig.js
│   │   │
│   │   ├── app.js
│   │   └── index.js
│   │
│   ├── .env.example
│   └── package.json
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Install the following:

- Node.js 20 or later
- npm
- Google Gemini API key
- Git

A local SQLite database is used by default. A Turso database can also be configured for hosted storage.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd DocCheck-AI
```

### 2. Install Dependencies

Run this command from the project root:

```bash
npm install
```

The root project uses npm workspaces to install frontend and backend dependencies.

### 3. Configure Environment Variables

Create the backend environment file:

**Windows PowerShell**

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Configure `server/.env`:

```env
PORT=4000

# Local libSQL / SQLite database
TURSO_DATABASE_URL=file:local.db
TURSO_AUTH_TOKEN=

# Google Gemini API
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODELS=gemini-2.5-flash,gemini-2.5-flash-lite

# Document storage
UPLOAD_DIR=./uploads

# Frontend URL
CLIENT_URL=http://localhost:5173
```

Configure `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

To use a hosted Turso database, set `TURSO_DATABASE_URL` to the database URL and `TURSO_AUTH_TOKEN` to its authentication token.

To use the local simulation mode without making Gemini API requests, the backend also supports:

```env
MOCK_GEMINI=true
```

For real document extraction, configure a valid Gemini API key and use the normal Gemini mode.

**Important:** Keep API keys and database credentials in server-side environment variables. Never commit `.env` files or real customer identity information to GitHub.

### 4. Initialize the Database

Run the database migration:

```bash
npm run migrate
```

This prepares the database schema required by the application.

### 5. Load Synthetic Demo Data

Run:

```bash
npm run seed
```

This inserts synthetic Aadhaar reference records and sample KYC applications for demonstrating the employee dashboard and verification workflow.

### 6. Run the Application

Start both frontend and backend from the project root:

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4000 |
| API Health Check | http://localhost:4000/api/health |
| Customer Portal | http://localhost:5173/customer |
| Employee Dashboard | http://localhost:5173/employee |

### 7. Test Gemini API Connectivity

To test the configured Gemini API key and model availability:

```bash
npm run test:gemini --workspace=@doccheck/server
```

### 8. Create Production Frontend Build

```bash
npm run build
```

The generated frontend production files are placed in `client/dist`.

---

## API Endpoints

All backend endpoints use the `/api` prefix.

### Health and Services

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks API and database health |
| GET | `/api/services` | Returns available banking services and document requirements |

### Customer Account APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/accounts` | Creates a new KYC application |
| GET | `/api/accounts/:accountId` | Retrieves an existing application |
| PUT | `/api/accounts/:accountId` | Updates customer details or service selection |
| POST | `/api/accounts/:accountId/documents` | Uploads a KYC document |
| DELETE | `/api/accounts/:accountId/documents/:storageKey` | Deletes an uploaded document |

For document uploads, use `multipart/form-data` with:

- `document`: The uploaded file.
- `type`: The document category, such as PAN Card, Aadhaar or Address Proof.

### AI Verification API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/accounts/:accountId/verify` | Runs Gemini extraction and customer-document comparison |

The verification response includes the updated account, extracted document information, field-level comparison results, verification stages and recommended application status.

### Employee APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employee/applications` | Returns applications, dashboard counts and audit timeline |
| GET | `/api/employee/applications/:accountId` | Retrieves detailed application and reference information |
| POST | `/api/employee/applications/:accountId/decision` | Records an employee decision and review note |

Employee decisions accept:

- `APPROVED`
- `REJECTED`
- `MORE_INFO_REQUESTED`

A review note is required for each decision.

---

## Verification Logic

DocCheck AI combines AI-based extraction with deterministic backend comparison.

### Information Extraction

Gemini processes each uploaded document and produces structured information in JSON format.

### Field Comparison

The backend applies field-specific comparison methods:

- Name and address: normalized text similarity.
- PAN: exact comparison after uppercase and whitespace normalization.
- Aadhaar: digit comparison and masked-number handling.
- Date of birth: normalized date comparison.
- PIN code: digit-based comparison.

### Text Similarity

For text fields, the backend uses Levenshtein distance to measure the difference between normalized strings.

The similarity percentage is calculated as:

\[
\text{Similarity} =
\left(1-\frac{\text{Levenshtein Distance}}
{\max(\text{Length of A},\text{Length of B})}\right)
\times 100
\]

The comparison engine uses field-specific thresholds to classify matching, partial and mismatching values.

### Decision Routing

The application receives an overall verification result:

- `PASS` – All evaluated checks pass.
- `REVIEW_NEEDED` – One or more checks require employee examination.
- `FAIL` – One or more required checks fail.

The backend maps these results to application statuses, while employees can record their final decisions through the employee review interface.

---

## Database Design

### `accounts`

Stores:

- Account ID.
- Service type.
- Customer-entered information.
- Application status.
- Uploaded document metadata.
- Gemini-extracted information.
- Field comparison results.
- Overall verification result.
- Employee review history.
- Decision notes.
- Creation and update timestamps.

### `aadhaar_records`

Stores synthetic reference information used for prototype checks:

- Aadhaar number.
- Full name.
- Date of birth.
- Mobile number.
- Email.
- PAN number.
- Address.
- City.
- State.
- PIN code.
- Record timestamps.

JSON-formatted information is stored in the application records to preserve extracted fields, document metadata, verification results and review history.

---

## Security and Responsible AI Usage

DocCheck AI incorporates several application-level safeguards:

- Gemini API keys are maintained on the backend.
- Uploaded files are checked for supported MIME types.
- File upload size is limited to 5 MB per document.
- Customer request fields are validated with Zod schemas.
- Helmet is used for HTTP security headers.
- CORS is configured for the frontend origin.
- Express Rate Limit controls API request frequency.
- Centralized error-handling middleware manages API errors.
- Gemini extraction instructions prohibit guessing missing document values.
- Partial and unreadable extraction results are distinguished from confirmed mismatches.
- Employee decisions are recorded in application review history.

The project is a prototype and uses synthetic customer and reference data for demonstrations. A field match indicates consistency between the submitted and extracted information; it does not independently establish the authenticity of an identity document.

---

## Team Contributions

The project is developed by a team of four members with responsibilities divided across the main application modules.

| Team Member | Responsibility |
|---|---|
| Member 1 | Database architecture, configuration, migrations, synthetic reference data and account persistence |
| Member 2 | Gemini AI integration, structured document extraction, comparison engine and verification APIs |
| Member 3 | Customer onboarding portal, customer information forms and document upload workflow |
| Member 4 | Employee dashboard, application detail page, reusable UI components, audit history and employee review interface |

The modules are integrated through shared REST APIs and a common application data model.

---

## Future Scope

The platform can be extended with:

- Advanced document quality assessment and image preprocessing.
- Additional identity and address document formats.
- Configurable field-weighted consistency scoring.
- Secure employee authentication and role-based authorization.
- Automated customer notifications.
- Document preview and annotation tools.
- Additional verification services and external reference integrations.
- Analytics for onboarding performance and document mismatch trends.

---

## Conclusion

DocCheck AI demonstrates how multimodal AI can be integrated into a customer onboarding workflow to reduce repetitive manual document checking and make verification results easier to understand.

By combining Gemini-powered document information extraction, deterministic field comparison, application status management and an employee review dashboard, the platform provides an end-to-end prototype for AI-assisted KYC document verification.

**DocCheck AI – Making Customer Onboarding Smarter, Faster and More Transparent.**