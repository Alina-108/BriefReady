/**
 * Express middleware validating req.body against a Zod schema.
 * Returns clear, beginner-friendly validation messages without logging confidential input.
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return res.status(400).json({
        success: false,
        error: firstIssue?.message || 'Please check your input and try again.',
        fieldErrors: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    req.validatedBody = result.data;
    return next();
  };
}
