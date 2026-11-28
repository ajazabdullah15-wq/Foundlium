function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const payload = {
    message: err.message || 'Internal server error'
  };
  if (err.errors) {
    payload.errors = err.errors;
  }
  res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
