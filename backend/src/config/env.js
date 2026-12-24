import dotenv from 'dotenv';

dotenv.config({ quiet: true });

/**
 * Centralised configuration. Values are read lazily through getters so that
 * scripts and tests can set process.env before the first access.
 */
export const env = {
  get nodeEnv() {
    return process.env.NODE_ENV || 'development';
  },
  get isProduction() {
    return this.nodeEnv === 'production';
  },
  get isTest() {
    return this.nodeEnv === 'test';
  },
  get port() {
    return Number(process.env.PORT) || 5050;
  },
  get mongoUri() {
    return process.env.MONGO_URI;
  },
  get jwtSecret() {
    return process.env.JWT_SECRET;
  },
  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN || '1d';
  },
  get clientUrls() {
    return (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean);
  },
  get uploadDir() {
    return process.env.UPLOAD_DIR || 'uploads';
  },
  get maxUploadMb() {
    return Number(process.env.MAX_UPLOAD_MB) || 5;
  },
};

export function assertRequiredEnv(keys = ['MONGO_URI', 'JWT_SECRET']) {
  const missing = keys.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. ` +
        'Copy backend/.env.example to backend/.env and fill in the values.',
    );
  }
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long.');
  }
}
