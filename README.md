# Assignment 2 — Web Application Architecture with Express

- **Student:** Aibek Zhenisbekuly
- **Group:** SE2522
- **Student ID:** 253830
- **Variant:** 21 — Coworking and Meeting Rooms

## Overview

This project moves the A1 meeting room booking calculator application to **Express 5** using the **MVC pattern** with separated `routes`, `controllers`, `services`, `models` (JSON repository), `middlewares`, and server-rendered **EJS** views. The A1 calculator remains available as a feature on `/calculator` and `/api/calculate`.

## Tech Stack

- Node.js (ES Modules)
- Express 5 (`express`)
- EJS (`ejs`)
- JSON file storage (`fs/promises`) in `data/items.json`

No extra runtime dependencies are used.

## How to Run

```bash
npm install
npm start       # runs server.js on PORT or 3000
npm run dev     # runs node --watch server.js
npm test        # runs unit tests (including A1 calculator tests)
```

## Project Structure

```text
app.js                  # Express app setup and middleware order
server.js               # Entry point (listen only)
routes/                 # pages, items, api, calculator routers
controllers/            # Request/response handling (no fs/SQL)
services/               # Business rules & filtering (no req/res)
models/                 # items.repository.js (fs/promises only)
middlewares/            # logger, validate, load-item, not-found, error-handler
schemas/                # Shared validation schema (create & update)
views/                  # EJS partials, items/*, error, calculator
public/                 # Static CSS
lib/calculator.js       # A1 calculator logic (unchanged)
data/items.json         # Seed data (>= 8 records)
```

## Pages (Server-Rendered EJS)

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/` | Home page | 200 | — |
| GET | `/items` | List with search (`?q=`), filter (`?status=`), sort (`?sort=&order=`) | 200 | 400 |
| GET | `/items/new` | Empty create form | 200 | — |
| POST | `/items` | Create item | 303 redirect to `/items/:id?msg=created` | 400 |
| GET | `/items/:id` | Item details | 200 | 404 |
| GET | `/items/:id/edit` | Edit form | 200 | 404 |
| POST | `/items/:id` | Update item | 303 redirect to `/items/:id?msg=updated` | 400, 404, 409 |
| POST | `/items/:id/delete` | Delete item after confirmation | 303 redirect to `/items?msg=deleted` | 404 |
| GET | `/calculator` | A1 booking cost calculator | 200 | 400 |
| GET | `/about` | Student and variant info | 200 | — |

## Read-Only JSON Endpoints

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | `/api/items` | 200 JSON array (supports `q`, `status`, `sort`, `order`) | 400 |
| GET | `/api/items/:id` | 200 JSON object | 404 JSON |
| GET | `/api/calculate` | 200 JSON calculator result | 400 JSON |

## Middleware Order

1. Body parsers (`express.urlencoded`, `express.json`) and static files (`express.static`)
2. Custom request `logger` (method, URL, status, duration in ms via `res.on('finish')`)
3. Application routers (`/`, `/calculator`, `/items`, `/api`)
4. `notFound` (404 HTML page or JSON for `/api/*`)
5. Central `errorHandler` (4 parameters: `(err, req, res, next)`)

## Business Rule

Implemented in `services/items.service.js`:
1. **Unique title check (Create):** Creating an item with a title that already exists (case-insensitive) returns `409 Conflict`.
2. **State transition rule (Update):** An item with status `archived` cannot be moved back to `active` or `draft`; attempting to do so returns `409 Conflict`.

## Security (XSS Prevention)

All user-provided data is rendered with escaped EJS tags (`<%= %>`). Unescaped tags (`<%- %>`) are used only for `include(...)` partials.

## Screenshots

- ![List page with search/filter/sort](screenshots/list-filters.png) — List page with search/filter/sort
- ![Create form with validation errors (400)](screenshots/form-errors.png) — Create form with validation errors (400)
- ![Item details page](screenshots/details.png) — Item details page
- ![404 error page](screenshots/not-found-404.png) — 404 error page
- ![XSS test: item titled `<script>alert(1)</script>` rendered safely as text](screenshots/xss-test.png)