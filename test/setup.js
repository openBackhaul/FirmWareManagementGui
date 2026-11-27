/**
 * Test setup and polyfills for Node.js test runner
 * Matches enterprise test environment in openBackhaul SDN microservices
 */

if (!globalThis.sessionStorage) {
  const store = new Map();
  globalThis.sessionStorage = {
    getItem: (k) => store.get(k) || null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

// Ensure mock fallback is active for unit/service tests
process.env.VITE_ENABLE_MOCK_FALLBACK = 'true';
process.env.VITE_BACKEND_URL = '';
