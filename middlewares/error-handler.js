export function errorHandler(err, req, res, next) {
  const status = err.status || 500;

  if (status >= 500) {
    console.error(err.stack || err);
  }

  if (req.originalUrl.startsWith('/api/')) {
    const payload =
      status === 404
        ? { error: 'NotFound', message: err.message || 'Not found' }
        : { error: err.name || 'Error', message: err.message || 'Server error', errors: err.errors };
    return res.status(status).json(payload);
  }

  if (status === 400 && err.errors && req.method === 'POST') {
    const isEdit = /^\/items\/[^/]+$/.test(req.path);
    const view = isEdit ? 'items/form' : 'items/form';
    return res.status(400).render(view, {
      item: req.body,
      errors: err.errors,
      isEdit,
      action: req.originalUrl
    });
  }

  return res.status(status).render('error', {
    status,
    message: status >= 500 ? 'Internal server error' : err.message,
    errors: err.errors || null
  });
}