/** Human-readable message for any API/network error. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection and that the API is running.';
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  return error.response?.data?.message || error.message || fallback;
}

/** Maps API validation details to { fieldName: message }. */
export function getFieldErrors(error) {
  const details = error?.response?.data?.details;
  if (!Array.isArray(details)) return {};
  return details.reduce((acc, detail) => {
    if (detail.field && !acc[detail.field]) acc[detail.field] = detail.message;
    return acc;
  }, {});
}

/** Runs a Zod schema and returns { data } or { errors: { field: message } }. */
export function validateForm(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };
  const errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.');
    if (!errors[key]) errors[key] = issue.message;
  }
  return { data: null, errors };
}
