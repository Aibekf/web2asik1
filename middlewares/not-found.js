export function notFound(req, res) {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ error: 'NotFound', message: 'Resource not found' });
  }
  return res.status(404).render('error', {
    status: 404,
    message: 'Page not found',
    errors: null
  });
}