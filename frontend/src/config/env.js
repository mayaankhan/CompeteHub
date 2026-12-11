// One place for environment settings.
// Vite only exposes variables that start with VITE_ to the browser.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Mock mode is ON only when VITE_USE_MOCK is exactly "true".
// A missing or misspelled value falls back to the REAL backend, so a forgotten
// setting can never ship demo data by accident.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
