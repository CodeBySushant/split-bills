const INVALID_ID = '22P02'; // PostgreSQL's code for text that is not a valid UUID

// Express knows this is the error handler because it has four parameters.
export function errorHandler(err, req, res, next) {
  if (err.code === INVALID_ID) return res.status(400).json({ error: 'Invalid id' });
  if (err.status) return res.status(err.status).json({ error: err.message });

  // Unexpected error: log the details, but don't show them to the client.
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again' });
}
