# Flex Living — Reviews Dashboard (Assessment)

A small demo app for the Flex Living Developer Assessment.  
This application provides a Manager Dashboard to view and moderate Hostaway reviews (mocked), and a public property page that shows only manager-approved reviews.

---

## What this project includes

- **Backend** (`/backend`)
  - `server.js` — Express API that reads `mock-hostaway.json`, normalizes reviews, and exposes:
    - `GET /api/reviews/hostaway` — returns normalized listings & reviews with `approved` flags
    - `POST /api/reviews/approve` — toggle approval for a review (body: `{ id, approve }`)
  - `mock-hostaway.json` — provided mock Hostaway data.
  - `approvals.json` — generated file storing approved review IDs.

- **Frontend** (`/frontend`)
  - React + Vite app (simple UI)
  - Manager Dashboard: view reviews, approve/unapprove
  - Public page: `/public?listing=<listingName>` shows approved reviews for a listing

---

## Tech stack

- Backend: Node.js, Express
- Frontend: React (Vite)
- Persistence (test): JSON file (`approvals.json`)
- Other: CORS enabled for dev, nodemon for server dev

---

## How to run (local)

### Prerequisites
- Node.js (LTS)
- npm
- Git (optional)

### Steps

1. Clone or copy the repo to a folder:
   ```bash
   cd /path/to/flex-reviews
