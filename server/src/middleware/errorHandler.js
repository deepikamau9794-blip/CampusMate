export function errorHandler(err, req, res, next) {
  console.error('[Error Handler]', err);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Uploaded file exceeds the 10MB size limit.'
      });
    }
    return res.status(400).json({
      success: false,
      message: `File upload error: ${err.message}`
    });
  }

  if (err.status) {
    return res.status(err.status).json({
      success: false,
      message: err.message
    });
  }

  // Safe generic response without leaking database internals
  return res.status(500).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.'
  });
}
