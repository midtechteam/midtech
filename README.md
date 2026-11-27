# MID Technology Private Limited - Website

A production-ready corporate website for MID Technology Private Limited, the parent company of TripO.

Built with **React + TypeScript + Tailwind CSS** (frontend) and **FastAPI + Supabase** (backend).

## Tech Stack

### Frontend
- React 18 with TypeScript (strict mode)
- Vite 6
- Tailwind CSS 3.4
- React Router 6
- TanStack Query 5
- React Hook Form + Zod validation
- Lucide React icons

### Backend
- Python 3.13 + FastAPI
- Pydantic v2 + Pydantic Settings
- Supabase Python SDK
- JWT authentication (python-jose)
- Structured logging

### Database
- Supabase PostgreSQL
- Row Level Security (RLS)
- SQL migrations

## Project Structure

```
midtech/
├── frontend/            # React + TypeScript frontend
│   ├── src/
│   │   ├── components/  # Reusable components (Header, Footer, etc.)
│   │   ├── pages/       # Page components
│   │   ├── layouts/     # Layout wrappers
│   │   ├── hooks/       # Custom hooks
│   │   ├── services/    # API client
│   │   ├── lib/         # Utilities
│   │   └── types/       # TypeScript types
│   └── public/          # Static assets
├── backend/             # FastAPI backend
│   ├── app/
│   │   ├── api/routes/  # API endpoints
│   │   ├── core/        # Config, security, logging
│   │   ├── schemas/     # Pydantic models
│   │   ├── services/    # Business logic
│   │   └── dependencies/# Auth dependencies
│   └── tests/           # Backend tests
├── supabase/            # Database
│   ├── migrations/      # SQL migrations
│   └── seed.sql         # Seed data
└── docs/                # Documentation
```

## Setup

### Prerequisites
- Node.js 20+
- Python 3.12+
- Supabase project (with URL, anon key, and service role key)

### 1. Environment Variables

```bash
cp .env.example .env
# Edit .env with your actual values
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:3000

### 3. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend runs at http://localhost:8000

### 4. Database

Run the SQL migration in your Supabase dashboard (SQL Editor):
1. Open `supabase/migrations/001_initial_schema.sql`
2. Run it in the Supabase SQL Editor
3. Optionally run `supabase/seed.sql` for initial data

### 5. Production Build

```bash
cd frontend
npm run build
```

The built files are in `frontend/dist/`.

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Hero section matching reference design |
| About | `/about` | Company overview, mission, vision, values |
| Products | `/products` | Product ecosystem (TripO) |
| Services | `/services` | Technology services offered |
| Careers | `/careers` | Job listings and applications |
| Contact | `/contact` | Contact form |
| Admin | `/admin` | Admin dashboard (login at `/admin/login`) |

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/health` | — | Health check |
| GET | `/api/v1/products` | — | List products |
| GET | `/api/v1/products/:slug` | — | Get product |
| GET | `/api/v1/careers` | — | List published jobs |
| GET | `/api/v1/careers/:slug` | — | Get job details |
| POST | `/api/v1/contact` | — | Submit contact form |
| POST | `/api/v1/careers/:slug/applications` | — | Apply for job |
| POST | `/api/v1/admin/login` | — | Admin login |
| GET | `/api/v1/admin/contact-submissions` | Admin | List submissions |
| PATCH | `/api/v1/admin/contact-submissions/:id` | Admin | Update status |
| GET | `/api/v1/admin/job-openings` | Admin | List all jobs |
| GET | `/api/v1/admin/applications` | Admin | List applications |

## Running Tests

```bash
# Backend tests
cd backend
pytest tests/ -v

# Frontend type check
cd frontend
npx tsc --noEmit
```

## Security

- Supabase service role key is never exposed to the browser
- All credentials loaded from environment variables
- RLS policies enforce access control at the database level
- Admin endpoints protected with JWT authentication
- Input validation on both frontend (Zod) and backend (Pydantic)
- Private storage for sensitive documents

## Deployment

### Frontend
Build and deploy the `frontend/dist/` output to any static hosting (Vercel, Netlify, Cloudflare Pages).

### Backend
Deploy as a Docker container or on any Python-compatible platform:

```bash
cd backend
docker build -t mid-api .
docker run -p 8000:8000 --env-file ../.env mid-api
```

## Limitations

- Resume upload is documented but not yet implemented (requires Supabase Storage bucket configuration)
- Admin user management is based on environment variables; for multi-admin support, use Supabase Auth
- Product data falls back to static content if the database is unavailable
- Font loading depends on Google Fonts CDN availability
