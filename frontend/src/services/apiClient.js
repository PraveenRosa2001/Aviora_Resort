// import axios from 'axios';
// import env from '../config/env';

// export const SESSION_KEY = 'aviora_auth_session';

// // baseURL comes straight from the config module. No '/mock-api' fallback:
// // if the variable is missing, env.js has already thrown a clear error.
// const apiClient = axios.create({
//   baseURL: env.apiBaseUrl,
//   timeout: 10000000,
//   headers: {
//     'Content-Type': 'application/json',
//     Accept: 'application/json',
//   },
// });

// // Request interceptor - attach the JWT if a session exists
// apiClient.interceptors.request.use(
//   (config) => {
//     try {
//       const savedSession = localStorage.getItem(SESSION_KEY);
//       if (savedSession) {
//         const { token } = JSON.parse(savedSession);
//         if (token) {
//           config.headers.Authorization = `Bearer ${token}`;
//         }
//       }
//     } catch (e) {
//       // corrupt session entry - send the request unauthenticated
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Response interceptor - unwrap the body and normalise errors
// apiClient.interceptors.response.use(
//   (response) => response.data,
//   (error) => {
//     const status = error.response?.status;
//     const url = error.config?.url ?? '';

//     // A 401 from login, register, or logout is not an unexpected session expiry
//     // requiring a forced redirect to /login.
//     const isCredentialCheck =
//       url.includes('/auth/login') ||
//       url.includes('/auth/register') ||
//       url.includes('/auth/logout');

//     if (status === 401 && !isCredentialCheck) {
//       try {
//         localStorage.removeItem(SESSION_KEY);
//       } catch (e) {
//         // ignore
//       }
//       if (window.location.pathname !== '/login') {
//         window.location.href = '/login?expired=1';
//       }
//     }

//     const message =
//       error.response?.data?.message ??
//       error.message ??
//       'An unexpected error occurred.';

//     const normalised = new Error(message);
//     normalised.status = status ?? null;
//     return Promise.reject(normalised);
//   }
// );

// export default apiClient;

import { getView, checkSessionError } from './sessionView';
import axios from 'axios';
import env from '../config/env';

// The browser handles the host-only session cookie. No application code reads it.
const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  timeout: 30000,
  headers: { Accept: 'application/json', 'X-Aviora-Client': 'web' },
});

apiClient.interceptors.request.use(config => {
  config.avioraView = getView();
  if (config.avioraView) config.headers['X-Aviora-View'] = config.avioraView;
  return config;
}, undefined, { synchronous: true });

apiClient.interceptors.response.use(
  response => {
    if (response.config && response.config.avioraView !== getView()) {
      return Promise.reject(new Error("Your session changed. Please retry."));
    }
    return response.data;
  },
  error => {
    const status = error.response?.status;
    checkSessionError(error.config?.avioraView, status, error.response?.data);
    // Do not propagate Axios config, Authorization or the submitted password to Redux.
    const message = error.response?.data?.message || 'The service could not complete this request. Please try again.';
    const failure = new Error(message);
    failure.status = status || null;
    return Promise.reject(failure);
  },
);

export default apiClient;