export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express recognises an error handler by its four parameters.
export function errorHandler(error, req, res, next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large' });
  }
  // The real reason goes to the server log only, never to the client.
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server' });
}
