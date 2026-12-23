import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_PATH = path.resolve('data/items.json');

export async function readAll() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

export async function writeAll(items) {
  await fs.writeFile(DATA_PATH, JSON.stringify(items, null, 2) + '\n', 'utf8');
}