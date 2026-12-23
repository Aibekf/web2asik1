import * as itemsService from '../services/items.service.js';

function parseListQuery(query) {
  return {
    q: query.q ? String(query.q) : '',
    status: query.status ? String(query.status) : '',
    sort: query.sort ? String(query.sort) : 'createdAt',
    order: query.order ? String(query.order) : 'desc'
  };
}

export async function listPage(req, res) {
  const filters = parseListQuery(req.query);
  const items = await itemsService.listItems(filters);
  res.render('items/list', {
    items,
    filters,
    msg: req.query.msg ? String(req.query.msg) : ''
  });
}

export function newFormPage(req, res) {
  res.render('items/form', {
    item: {},
    errors: null,
    isEdit: false,
    action: '/items'
  });
}

export async function createItem(req, res) {
  const created = await itemsService.createItem(req.body);
  res.redirect(303, `/items/${created.id}?msg=created`);
}

export function showPage(req, res) {
  res.render('items/show', {
    item: req.item,
    msg: req.query.msg ? String(req.query.msg) : ''
  });
}

export function editFormPage(req, res) {
  res.render('items/form', {
    item: req.item,
    errors: null,
    isEdit: true,
    action: `/items/${req.item.id}`
  });
}

export async function updateItem(req, res) {
  const updated = await itemsService.updateItem(req.params.id, req.body);
  res.redirect(303, `/items/${updated.id}?msg=updated`);
}

export async function deleteItem(req, res) {
  await itemsService.deleteItem(req.params.id);
  res.redirect(303, '/items?msg=deleted');
}

export async function apiList(req, res) {
  const filters = parseListQuery(req.query);
  const items = await itemsService.listItems(filters);
  res.status(200).json(items);
}

export function apiShow(req, res) {
  res.status(200).json(req.item);
}