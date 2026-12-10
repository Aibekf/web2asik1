import fs from 'node:fs/promises';
import path from 'node:path';

const MAX_BODY_BYTES = 10 * 1024;

export function sendHtml(res, statusCode, html, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=utf-8',
    ...extraHeaders
  });
  res.end(html);
}

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

export function sendEmpty(res, statusCode, extraHeaders = {}) {
  res.writeHead(statusCode, extraHeaders);
  res.end();
}

export async function sendStaticFile(res, filePath, contentType) {
  const fullPath = path.resolve(filePath);
  const data = await fs.readFile(fullPath);
  res.writeHead(200, {
    'Content-Type': contentType
  });
  res.end(data);
}

export function parseQuery(searchParams) {
  const obj = {};
  for (const [key, value] of searchParams.entries()) {
    obj[key] = value;
  }
  return obj;
}

export function readBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;

      if (totalBytes > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }

      chunks.push(buf);
    });

    req.on('end', () => {
      const rawText = Buffer.concat(chunks).toString('utf8');
      const params = new URLSearchParams(rawText);
      const data = {};
      for (const [key, value] of params.entries()) {
        data[key] = value;
      }
      resolve(data);
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}