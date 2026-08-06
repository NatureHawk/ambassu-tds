# Ambassu TDS

Technical Datasheet Management System for Ambassu Motors. Built to streamline the full lifecycle of motor enquiries — from customer specification intake through catalog matching, engineering review, and professional PDF datasheet generation.

## Overview

Ambassu TDS is an internal tool that automates what was previously a manual, document-heavy process:

1. A customer submits a motor specification request (power, voltage, poles, efficiency class, etc.)
2. The system matches the request against a catalog of 2,800+ motor models using a weighted scoring algorithm
3. An engineer reviews and adjusts the recommended match
4. The system generates a branded technical datasheet PDF, optionally with pricing breakdowns and dimensional drawings

The application is designed as a portable, self-contained deployment — a single SQLite database file, no external services required.

## Tech Stack

| Layer         | Technology                    |
|---------------|-------------------------------|
| Framework     | Next.js 16 (App Router)       |
| UI            | React 19, Tailwind CSS 4      |
| Database      | SQLite via Prisma ORM         |
| Auth          | NextAuth v5 (JWT, Credentials)|
| PDF Output    | @react-pdf/renderer, pdf-lib  |
| PDF Parsing   | pdf-parse                     |
| Language      | TypeScript                    |

## Features

- **Enquiry Management** — Multi-step wizard for creating motor specification enquiries with customer info, technical requirements, and automated recommendations
- **Motor Recommendation Engine** — Scores and ranks catalog matches based on power (30pts), pole count (25pts), voltage (15pts), frequency (10pts), efficiency class (10pts), mounting (5pts), and protection (5pts)
- **PDF Datasheet Generation** — Two template styles: a modern branded layout and a formal specification sheet that mirrors the company's existing DOCX format
- **Drawing PDF Generation** — Clones template drawings and appends frame-specific dimension tables
- **Quick Price Estimator** — Standalone tool for estimating motor pricing with toggleable cash extras (percentage-based and fixed-amount modifiers) across categories like Electrical, Mechanical, Accessories, Testing, and Special
- **Catalog Management** — Upload motor catalog PDFs and extract structured data using heuristic-based parsing
- **Catalog Verification** — Review and verify extracted motor data at the series and model level
- **PDF Editor** — In-browser PDF annotation with support for stamps, signatures, and logos
- **Role-Based Access** — Three roles (Admin, Engineer, Viewer) with middleware-enforced route protection

## Project Structure

```
src/
  app/
    (auth)/login/               # Login page
    (dashboard)/                # Authenticated layout
      page.tsx                  # Dashboard home
      enquiries/                # Enquiry CRUD + multi-step wizard
      price-estimator/          # Quick pricing tool
      review/                   # Catalog verification
      admin/catalogs/           # Catalog upload & management
      pdf-editor/               # PDF annotation tool
    api/                        # Route handlers (11 groups)
  components/
    layout/                     # Sidebar, Header, PageHeader
    providers/                  # Session provider
  lib/
    auth.ts                     # NextAuth configuration
    prisma.ts                   # Prisma client + JSON auto-parsing extension
    services/
      recommendation-engine.ts  # Motor matching algorithm
      pdf-generator.tsx         # Branded datasheet generation
      drawing-pdf-generator.ts  # Drawing PDF generation
      pdf-parser.ts             # Catalog PDF data extraction
    pdf/
      DatasheetTemplate.tsx     # Formal specification sheet template
  types/
    index.ts                    # Shared TypeScript interfaces
  middleware.ts                 # Auth + RBAC middleware

prisma/
  schema.prisma                 # 12 models (Users, Motors, Enquiries, Pricing, Drawings, PDF Editor)
  exported-data/                # Seed data (JSON exports)
  seed-all.ts                   # Database seeder
  migrations/                   # Schema migrations
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Clone the repository
git clone https://github.com/NatureHawk/ambassu-tds.git
cd ambassu-tds

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and set a proper NEXTAUTH_SECRET

# Run database migrations and seed data
npm run db:setup

# Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Windows Quick Start

For convenience on Windows, batch scripts are included:

```
setup.bat    # Installs dependencies, runs migrations, seeds data, and builds
start.bat    # Starts the production server and opens the browser
```

### Default Credentials

After seeding, the default admin account is created from the seed data. Check `prisma/exported-data/users.json` for credentials.

## Database

The application uses SQLite for zero-configuration portability. The database file is stored at `prisma/data/ambassu.db`.

### Schema Overview

- **Users** — Authentication with role-based access (Admin, Engineer, Viewer)
- **MotorSeries / MotorModel** — Motor catalog organized by product line, with full technical specifications per model
- **BrakeData** — Brake-specific parameters for brake motor models
- **PricingRule** — Configurable pricing modifiers (percentage, fixed amount, multiplier) across categories
- **Enquiry / EnquirySpec** — Customer enquiries with specification requirements and recommendation results
- **GeneratedDatasheet / GeneratedDrawing** — References to generated PDF output files
- **DrawingCatalog / DrawingDimension** — Drawing templates and frame-specific dimension data
- **PdfAsset / PdfEditSession** — Assets and sessions for the in-browser PDF editor

### Seed Data

The `prisma/exported-data/` directory contains pre-loaded production data:

- ~2,800 motor models across 20+ series
- 100+ pricing rules across 5 categories
- Drawing templates and dimension data for standard frame sizes

## Scripts

| Command           | Description                              |
|-------------------|------------------------------------------|
| `npm run dev`     | Start development server                 |
| `npm run build`   | Build for production                     |
| `npm start`       | Start production server                  |
| `npm run lint`    | Run ESLint                               |
| `npm run db:setup`| Run migrations and seed the database     |

## Architecture Notes

- **JSON in SQLite**: Since SQLite lacks native JSON column support, JSON data (motor specs, dimensions, annotations) is stored as text. The Prisma client is extended with query middleware that auto-parses these fields on read, keeping the rest of the codebase clean.
- **Dual PDF Templates**: Two distinct datasheet generators serve different purposes — a modern branded template for external communications and a formal specification sheet that matches the company's existing document format.
- **Heuristic PDF Parsing**: The catalog parser uses header-based column detection with numerical-range heuristics as fallback, enabling it to handle variations in catalog PDF formatting.

## License

Private. Internal use only.
