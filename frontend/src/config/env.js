// One place for environment settings.
// Vite only exposes variables that start with VITE_ to the browser.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// true  = use the built-in mock data (no backend needed)
// false = call the real backend through Axios
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
