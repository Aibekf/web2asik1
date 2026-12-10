import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve('data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

let writeQueue = Promise.resolve();

function enqueueWrite(task) {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

async function readHistoryUnsafe() {
  try {
    const content = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) {
      const err = new Error('History data must be an array');
      err.code = 'CORRUPT_HISTORY';
      throw err;
    }
    return parsed;
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeHistoryUnsafe(items) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(HISTORY_FILE, JSON.stringify(items, null, 2), 'utf8');
}

export async function getHistory(limit = 20) {
  const items = await readHistoryUnsafe();
  const sorted = [...items].reverse();
  return sorted.slice(0, limit);
}

export async function getAllHistoryNewestFirst() {
  const items = await readHistoryUnsafe();
  return [...items].reverse();
}

export async function appendHistoryRecord(record) {
  return enqueueWrite(async () => {
    const items = await readHistoryUnsafe();
    items.push(record);
    await writeHistoryUnsafe(items);
    return record;
  });
}

export async function clearHistory() {
  return enqueueWrite(async () => {
    await writeHistoryUnsafe([]);
  });
}