# Variant 21: Coworking and Meeting Rooms

Student: **Aibek Zhenisbekuly** (Student ID: **253830**)

Plain Node.js server implementing the coworking and meeting room booking cost calculator, server-side validation, JSON file persistence, and HTML/JSON endpoints.

## Run Instructions

1. Install dependencies: `npm install`
2. Run tests: `npm test`
3. Start server: `npm start` (or `npm run dev`)

## Environment Variables

- `PORT` — server port (default: `3000`).

## Endpoints

- `GET /` — booking form HTML
- `GET /style.css` — stylesheet
- `POST /calculate` — submit form (`application/x-www-form-urlencoded`), returns result HTML (`200`) or validation errors HTML (`400`)
- `GET /api/calculate` — query parameters calculation, returns JSON (`200`) or `ValidationError` (`400`)
- `GET /api/history` — history list (`?limit=1..100`, default `20`), returns JSON array (`200`)
- `GET /api/history.csv` — download history as CSV (`200`)
- `DELETE /api/history` — clear history (`204`)
- `GET /about` — author, student ID, variant, and domain info (`200`)

## Decisions

Built the server with Node.js core `http` and `Map`-based routing to keep zero external runtime dependencies. Isolated calculation logic in a pure function so it can be unit-tested directly with `node:test` and reused in later assignments. Added a promise queue in `lib/storage.js` to serialize concurrent writes to `data/history.json`.

## Screenshots

1. Form (`GET /`): ![Form](screenshots/form.png)
2. Result (`POST /calculate`): ![Result](screenshots/result.png)
3. Validation Error (`400 Bad Request`): ![Validation 400](screenshots/error-400.png)
4. Postman (`GET /api/calculate`): ![Postman API](screenshots/postman-api.png)