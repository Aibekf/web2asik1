import { getById } from '../services/items.service.js';

export async function loadItem(req, res, next) {
  const item = await getById(req.params.id);
  req.item = item;
  res.locals.item = item;
  next();
}