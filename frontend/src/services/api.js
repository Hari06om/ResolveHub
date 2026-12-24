import axios from 'axios';

export const TOKEN_KEY = 'resolvehub_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Central Axios client: every API call goes through this instance. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isCredentialRequest = url.includes('/auth/login') || url.includes('/auth/register');
    if (status === 401 && !isCredentialRequest && tokenStorage.get()) {
      // Let AuthContext sign the user out and explain why.
      window.dispatchEvent(new CustomEvent('auth:expired', { detail: error.response?.data?.message }));
    }
    return Promise.reject(error);
  },
);

/** Drops empty values so they are not sent as query parameters. */
export const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && !value.length)),
  );
