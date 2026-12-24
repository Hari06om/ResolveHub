import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { removeUploadedFile } from './upload.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

function normalise(err) {
  if (err instanceof ApiError) return err;

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Attachment is too large. Maximum size is ${env.maxUploadMb} MB.`
        : 'Invalid file upload.';
    return ApiError.badRequest(message);
  }
  if (err?.type === 'entity.parse.failed') {
    return ApiError.badRequest('Malformed JSON request body.');
  }
  if (err?.type === 'entity.too.large') {
    return new ApiError(413, 'Request body is too large.');
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return ApiError.badRequest('Validation failed.', details);
  }
  if (err instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid value for ${err.path}.`);
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    const message = field === 'email' ? 'An account with this email already exists.' : `Duplicate value for ${field}.`;
    return ApiError.conflict(message, [{ field, message }]);
  }
  return null;
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Clean up an uploaded file if the request failed after multer stored it.
  removeUploadedFile(req.file);

  const apiError = normalise(err);
  if (!apiError) {
    if (!env.isTest) console.error('[unhandled]', err);
    res.status(500).json({
      message: 'Something went wrong on our side. Please try again.',
      ...(env.isProduction ? {} : { stack: err?.stack }),
    });
    return;
  }

  if (apiError.statusCode >= 500 && !env.isTest) console.error(err);
  res.status(apiError.statusCode).json({
    message: apiError.message,
    ...(apiError.details ? { details: apiError.details } : {}),
  });
}
