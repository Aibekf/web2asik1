import crypto from 'node:crypto';
import http from 'node:http';
import { calculateBookingCost } from './lib/calculator.js';
import { validateBookingInput } from './lib/validate.js';
import {
  getHistory,
  getAllHistoryNewestFirst,
  appendHistoryRecord,
  clearHistory
} from './lib/storage.js';
import {
  sendHtml,
  sendJson,
  sendEmpty,
  sendStaticFile,
  parseQuery,
  readBody
} from './lib/http-utils.js';

const PORT = Number(process.env.PORT) || 3000;
const AUTHOR_FOOTER = 'Aibek Zhenisbekuly (253830) · Variant 21: Coworking and Meeting Rooms';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getTierBadge(result) {
  if (result.peakHours >= 3) {
    return { label: 'High Peak Booking', cssClass: 'badge-high-peak' };
  }
  if (result.peakHours > 0) {
    return { label: 'Peak Hours Included', cssClass: 'badge-peak' };
  }
  return { label: 'Off-Peak Booking', cssClass: 'badge-standard' };
}

function renderFormPage({ values = {}, errors = {} } = {}) {
  const hourlyRate = escapeHtml(values.hourlyRate ?? '5000');
  const startTime = escapeHtml(values.startTime ?? '08:00');
  const endTime = escapeHtml(values.endTime ?? '11:00');
  const memberType = values.memberType ?? 'guest';
  const equipment = values.equipment ?? 'none';

  const errorEntries = Object.entries(errors);
  const errorBlock =
    errorEntries.length > 0
      ? `<div class="error-box">
          <strong>Validation Errors</strong>
          <ul class="error-list">
            ${errorEntries.map(([field, msg]) => `<li>${escapeHtml(field)}: ${escapeHtml(msg)}</li>`).join('')}
          </ul>
        </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Meeting Room Booking Calculator</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <nav class="nav">
      <a href="/">Calculator</a>
      <a href="/about">About</a>
      <a href="/api/history?limit=10">Recent History (JSON)</a>
    </nav>
  </header>

  <main class="container">
    <h1>Coworking &amp; Meeting Room Calculator</h1>
    <p class="subtitle">Calculate room booking cost with peak hours (09:00-18:00), equipment, and membership discounts.</p>
    ${errorBlock}
    <form action="/calculate" method="POST" class="card form-grid">
      <div class="field">
        <label for="hourlyRate">Hourly Rate (KZT)</label>
        <input id="hourlyRate" name="hourlyRate" type="number" min="100" max="1000000" step="50" value="${hourlyRate}" required />
      </div>

      <div class="field">
        <label for="startTime">Start Time</label>
        <input id="startTime" name="startTime" type="time" value="${startTime}" required />
      </div>

      <div class="field">
        <label for="endTime">End Time</label>
        <input id="endTime" name="endTime" type="time" value="${endTime}" required />
      </div>

      <div class="field">
        <label for="memberType">Member Type</label>
        <select id="memberType" name="memberType" required>
          <option value="guest" ${memberType === 'guest' ? 'selected' : ''}>Guest (0% discount)</option>
          <option value="member" ${memberType === 'member' ? 'selected' : ''}>Member (-20% discount)</option>
          <option value="resident" ${memberType === 'resident' ? 'selected' : ''}>Resident (-40% discount)</option>
        </select>
      </div>

      <div class="field">
        <label for="equipment">Equipment</label>
        <select id="equipment" name="equipment">
          <option value="none" ${equipment === 'none' ? 'selected' : ''}>None (0 KZT)</option>
          <option value="projector" ${equipment === 'projector' ? 'selected' : ''}>Projector (+1,000 KZT)</option>
        </select>
      </div>

      <button type="submit" class="btn">Calculate Booking Cost</button>
    </form>
  </main>

  <footer class="site-footer">
    <p>${escapeHtml(AUTHOR_FOOTER)}</p>
  </footer>
</body>
</html>`;
}

function renderResultPage(record, recentItems) {
  const badge = getTierBadge(record.result);
  const recentHtml =
    recentItems.length === 0
      ? '<p>No calculations recorded yet.</p>'
      : `<ul class="summary-list">
          ${recentItems
            .map(
              (item) =>
                `<li><strong>${escapeHtml(item.input.startTime)}-${escapeHtml(item.input.endTime)}</strong> (${escapeHtml(item.input.memberType)}) · Total: <strong>${escapeHtml(item.result.total)} KZT</strong></li>`
            )
            .join('')}
        </ul>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Booking Cost Result</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <nav class="nav">
      <a href="/">Calculator</a>
      <a href="/about">About</a>
      <a href="/api/history?limit=10">Recent History (JSON)</a>
    </nav>
  </header>

  <main class="container">
    <h1>Booking Cost Result</h1>

    <div class="card">
      <span class="badge ${badge.cssClass}">${escapeHtml(badge.label)}</span>

      <h2>Input</h2>
      <ul class="summary-list">
        <li>Hourly Rate: <strong>${escapeHtml(record.input.hourlyRate)} KZT</strong></li>
        <li>Time Window: <strong>${escapeHtml(record.input.startTime)} - ${escapeHtml(record.input.endTime)}</strong></li>
        <li>Member Type: <strong>${escapeHtml(record.input.memberType)}</strong></li>
        <li>Equipment: <strong>${escapeHtml(record.input.equipment)}</strong></li>
      </ul>

      <h2>Calculation Result</h2>
      <ul class="summary-list">
        <li>Total Hours: <strong>${escapeHtml(record.result.hours)}</strong></li>
        <li>Peak Hours (09:00-18:00): <strong>${escapeHtml(record.result.peakHours)}</strong></li>
        <li>Discounts: <strong>${escapeHtml(record.result.discounts)} KZT</strong></li>
        <li>Total Cost: <strong>${escapeHtml(record.result.total)} KZT</strong></li>
      </ul>

      <div class="actions">
        <a href="/" class="btn">Calculate again</a>
        <a href="#last-10" class="btn">Last 10 calculations</a>
      </div>
    </div>

    <div id="last-10" class="card">
      <h2>Last 10 Calculations</h2>
      ${recentHtml}
    </div>
  </main>

  <footer class="site-footer">
    <p>${escapeHtml(AUTHOR_FOOTER)}</p>
  </footer>
</body>
</html>`;
}

function renderAboutPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <nav class="nav">
      <a href="/">Calculator</a>
      <a href="/about">About</a>
      <a href="/api/history?limit=10">Recent History (JSON)</a>
    </nav>
  </header>

  <main class="container">
    <h1>About</h1>
    <div class="card">
      <ul class="summary-list">
        <li>Name: <strong>Aibek Zhenisbekuly</strong></li>
        <li>Student ID: <strong>253830</strong></li>
        <li>Variant: <strong>21</strong></li>
        <li>Domain: <strong>Coworking and Meeting Rooms</strong></li>
        <li>Description: <strong>Booking cost calculator for coworking spaces and meeting rooms with peak-hour pricing (09:00-18:00), optional projector rental, and membership tier discounts.</strong></li>
      </ul>
    </div>
  </main>

  <footer class="site-footer">
    <p>${escapeHtml(AUTHOR_FOOTER)}</p>
  </footer>
</body>
</html>`;
}

function formatHistoryCsv(items) {
  const header = 'id,hourlyRate,startTime,endTime,memberType,equipment,hours,peakHours,discounts,total,createdAt';
  const rows = items.map((entry) => {
    const cols = [
      entry.id,
      entry.input?.hourlyRate ?? '',
      entry.input?.startTime ?? '',
      entry.input?.endTime ?? '',
      entry.input?.memberType ?? '',
      entry.input?.equipment ?? '',
      entry.result?.hours ?? '',
      entry.result?.peakHours ?? '',
      entry.result?.discounts ?? '',
      entry.result?.total ?? '',
      entry.createdAt ?? ''
    ];
    return cols.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',');
  });
  return [header, ...rows].join('\n');
}

const routes = new Map([
  [
    'GET /',
    async (_req, res) => {
      sendHtml(res, 200, renderFormPage());
    }
  ],
  [
    'GET /style.css',
    async (_req, res) => {
      await sendStaticFile(res, 'public/style.css', 'text/css; charset=utf-8');
    }
  ],
  [
    'GET /about',
    async (_req, res) => {
      sendHtml(res, 200, renderAboutPage());
    }
  ],
  [
    'POST /calculate',
    async (req, res) => {
      let bodyData;
      try {
        bodyData = await readBody(req);
      } catch (err) {
        if (err.statusCode === 413) {
          sendHtml(res, 413, renderFormPage({ errors: { body: 'Request body exceeds 10 KB limit' } }));
          return;
        }
        throw err;
      }

      const validation = validateBookingInput(bodyData);
      if (!validation.ok) {
        sendHtml(res, 400, renderFormPage({ values: validation.values, errors: validation.errors }));
        return;
      }

      const result = calculateBookingCost(validation.values);
      const record = {
        id: crypto.randomUUID(),
        input: validation.values,
        result,
        createdAt: new Date().toISOString()
      };

      await appendHistoryRecord(record);
      const recentItems = await getHistory(10);
      sendHtml(res, 200, renderResultPage(record, recentItems));
    }
  ],
  [
    'GET /api/calculate',
    async (_req, res, urlObj) => {
      const queryInput = parseQuery(urlObj.searchParams);
      const validation = validateBookingInput(queryInput);

      if (!validation.ok) {
        sendJson(res, 400, {
          error: 'ValidationError',
          details: validation.errors
        });
        return;
      }

      const result = calculateBookingCost(validation.values);
      const record = {
        id: crypto.randomUUID(),
        input: validation.values,
        result,
        createdAt: new Date().toISOString()
      };

      await appendHistoryRecord(record);
      sendJson(res, 200, record);
    }
  ],
  [
    'GET /api/history',
    async (_req, res, urlObj) => {
      const rawLimit = urlObj.searchParams.get('limit');
      let limit = 20;

      if (rawLimit !== null) {
        if (!/^\d+$/.test(rawLimit)) {
          sendJson(res, 400, { error: 'ValidationError', details: { limit: 'Limit must be an integer between 1 and 100' } });
          return;
        }
        limit = Number(rawLimit);
        if (limit < 1 || limit > 100) {
          sendJson(res, 400, { error: 'ValidationError', details: { limit: 'Limit must be between 1 and 100' } });
          return;
        }
      }

      const history = await getHistory(limit);
      sendJson(res, 200, history);
    }
  ],
  [
    'GET /api/history.csv',
    async (_req, res) => {
      const items = await getAllHistoryNewestFirst();
      const csv = formatHistoryCsv(items);
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="history.csv"'
      });
      res.end(csv);
    }
  ],
  [
    'DELETE /api/history',
    async (_req, res) => {
      await clearHistory();
      sendEmpty(res, 204);
    }
  ]
]);

const knownPaths = new Map();
for (const key of routes.keys()) {
  const [method, routePath] = key.split(' ');
  const list = knownPaths.get(routePath) ?? [];
  list.push(method);
  knownPaths.set(routePath, list);
}

const server = http.createServer(async (req, res) => {
  const startNs = process.hrtime.bigint();
  const method = (req.method || 'GET').toUpperCase();
  const urlObj = new URL(req.url || '/', 'http://localhost');
  const pathname = urlObj.pathname;

  res.on('finish', () => {
    const durationMs = (Number(process.hrtime.bigint() - startNs) / 1e6).toFixed(1);
    console.log(`${new Date().toISOString()} ${method} ${pathname} ${res.statusCode} ${durationMs}ms`);
  });

  try {
    const handler = routes.get(`${method} ${pathname}`);
    if (handler) {
      await handler(req, res, urlObj);
      return;
    }

    if (knownPaths.has(pathname)) {
      const allowed = knownPaths.get(pathname).join(', ');
      res.setHeader('Allow', allowed);
      if (pathname.startsWith('/api/')) {
        sendJson(res, 405, { error: 'MethodNotAllowed', allowed });
      } else {
        sendHtml(res, 405, `<h1>405 Method Not Allowed</h1><p>Allowed methods: ${escapeHtml(allowed)}</p>`);
      }
      return;
    }

    if (pathname.startsWith('/api/')) {
      sendJson(res, 404, { error: 'NotFound', message: 'Route not found' });
    } else {
      sendHtml(res, 404, `<h1>404 Not Found</h1><p>Page not found: ${escapeHtml(pathname)}</p>`);
    }
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      if (pathname.startsWith('/api/')) {
        sendJson(res, 500, { error: 'InternalServerError', message: 'Internal server error' });
      } else {
        sendHtml(res, 500, '<h1>500 Internal Server Error</h1><p>Something went wrong.</p>');
      }
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});