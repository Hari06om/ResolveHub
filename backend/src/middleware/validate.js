import { ApiError } from '../utils/ApiError.js';

const formatIssues = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join('.') || null,
    message: issue.message,
  }));

/**
 * Validates request parts with Zod schemas. Parsed (and coerced) values are
 * exposed on req.valid.{params,query,body}; handlers should read from there.
 */
export const validate = (schemas) => (req, _res, next) => {
  req.valid = req.valid || {};
  for (const part of ['params', 'query', 'body']) {
    const schema = schemas[part];
    if (!schema) continue;
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      throw ApiError.badRequest('Please correct the highlighted fields.', formatIssues(result.error.issues));
    }
    req.valid[part] = result.data;
  }
  next();
};
