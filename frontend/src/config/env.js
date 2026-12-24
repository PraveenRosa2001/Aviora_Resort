// // Centralised environment configuration.
// // Reads variables exposed by Vite through import.meta.env.
// // Supports AVIORA_ and VITE_ prefixes configured in vite.config.js.

// const rawApiBaseUrl =
//   import.meta.env.AVIORA_API_BASE_URL ||
//   import.meta.env.VITE_API_BASE_URL ||
//   'https://localhost:7215/api';

// // Strip any trailing slash for consistent endpoint concatenation
// const apiBaseUrl = rawApiBaseUrl.replace(/\/+$/, '');

// export const env = {
//   apiBaseUrl,
//   staticDataPath: import.meta.env.VITE_STATIC_DATA_PATH || '/mock-api',
//   emailJs: {
//     serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
//     templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
//     publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
//   },
//   isDev: import.meta.env.DEV,
//   isProd: import.meta.env.PROD,
// };

// export default env;


const configured = import.meta.env.AVIORA_API_BASE_URL || import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api' : 'https://localhost:7215/api');
const api = new URL(configured, window.location.origin);
if (api.protocol !== 'https:' || api.username || api.password || api.search || api.hash ||
    (import.meta.env.PROD && (api.origin !== window.location.origin || api.pathname.replace(/\/+$/, '') !== '/api'))) {
  throw new Error('Deploy the website over HTTPS and route the same origin /api path to Aviora.');
}
export const env = {
  apiBaseUrl: api.href.replace(/\/+$/, ''),
  staticDataPath: import.meta.env.VITE_STATIC_DATA_PATH || '/mock-api',
  emailJs: { serviceId: '', templateId: '', publicKey: '' },
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};
export default env;