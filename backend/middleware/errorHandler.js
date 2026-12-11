/**
 * Centralized Express error handler.
 * Never logs confidential client request bodies and always returns calm, plain-English messages.
 */
export function errorHandler(err, req, res, _next) {
  const statusCode = err?.statusCode || (err?.type === 'entity.too.large' ? 413 : 500);

  // Minimal safe logging — never print req.body or confidential project text
  console.error(`[BriefReady API Error] ${req.method} ${req.path} -> HTTP ${statusCode}`);

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: 'Your request is too large. Please shorten your project description and try again.',
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'We could not read that request format. Please refresh the page and try again.',
    });
  }

  const userMessage =
    err?.userMessage ||
    'Something went wrong on our side while processing your request. Please try again in a moment.';

  return res.status(statusCode).json({
    success: false,
    error: userMessage,
  });
}
