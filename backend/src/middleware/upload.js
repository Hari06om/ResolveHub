import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED_TYPES = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/gif', '.gif'],
  ['image/webp', '.webp'],
  ['application/pdf', '.pdf'],
  ['text/plain', '.txt'],
]);

export const resolveUploadDir = () => path.resolve(process.cwd(), env.uploadDir);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    const dir = resolveUploadDir();
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(_req, file, cb) {
    // Random name: never trust or reuse the client-provided file name on disk.
    cb(null, `${crypto.randomUUID()}${ALLOWED_TYPES.get(file.mimetype) || ''}`);
  },
});

const uploader = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      cb(ApiError.badRequest('Unsupported file type. Allowed: PNG, JPG, GIF, WEBP, PDF, TXT.'));
      return;
    }
    cb(null, true);
  },
});

/** Accepts an optional single file in the "attachment" field. */
export const optionalAttachment = uploader.single('attachment');

export const removeUploadedFile = async (file) => {
  if (!file?.path) return;
  await fs.promises.unlink(file.path).catch(() => {});
};
