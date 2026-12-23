import crypto from 'node:crypto';
import * as repo from '../models/items.repository.js';

function createHttpError(status, message, details = null) {
  const err = new Error(message);
  err.status = status;
  if (details) err.details = details;
  return err;
}

export async function listItems({ q = '', status = '', sort = 'createdAt', order = 'desc' }) {
  const allowedSort = ['title', 'createdAt', 'updatedAt'];
  const allowedOrder = ['asc', 'desc'];

  if (!allowedSort.includes(sort) || !allowedOrder.includes(order)) {
    throw createHttpError(400, 'Invalid sort or order parameter');
  }

  let items = await repo.readAll();

  if (q.trim()) {
    const needle = q.trim().toLowerCase();
    items = items.filter((item) =>
      String(item.title || '').toLowerCase().includes(needle)
    );
  }

  if (status) {
    items = items.filter((item) => item.status === status);
  }

  const dir = order === 'asc' ? 1 : -1;
  items.sort((a, b) => {
    if (a[sort] < b[sort]) return -1 * dir;
    if (a[sort] > b[sort]) return 1 * dir;
    return 0;
  });

  return items;
}

export async function getById(id) {
  const items = await repo.readAll();
  const item = items.find((x) => x.id === id);
  if (!item) {
    throw createHttpError(404, 'Item not found');
  }
  return item;
}

export async function createItem(payload) {
  const items = await repo.readAll();

  const duplicate = items.some(
    (x) => String(x.title).toLowerCase() === String(payload.title).toLowerCase()
  );
  if (duplicate) {
    throw createHttpError(409, 'Item with this title already exists');
  }

  const now = new Date().toISOString();
  const item = {
    id: crypto.randomUUID(),
    ...payload,
    createdAt: now,
    updatedAt: now
  };

  items.push(item);
  await repo.writeAll(items);
  return item;
}

export async function updateItem(id, payload) {
  const items = await repo.readAll();
  const idx = items.findIndex((x) => x.id === id);
  if (idx === -1) {
    throw createHttpError(404, 'Item not found');
  }

  const current = items[idx];
  if (current.status === 'archived' && payload.status !== 'archived') {
    throw createHttpError(409, 'Archived item cannot return to active status');
  }

  const updated = {
    ...current,
    ...payload,
    id: current.id,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString()
  };

  items[idx] = updated;
  await repo.writeAll(items);
  return updated;
}

export async function deleteItem(id) {
  const items = await repo.readAll();
  const idx = items.findIndex((x) => x.id === id);
  if (idx === -1) {
    throw createHttpError(404, 'Item not found');
  }
  items.splice(idx, 1);
  await repo.writeAll(items);
}