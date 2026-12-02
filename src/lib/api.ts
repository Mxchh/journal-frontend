const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const productionApiUrl = configuredApiUrl || "https://journal-backend.onrender.com";

// In development, send requests to Vite's proxy so the browser avoids a CORS
// request between localhost:5173 and the MAMP Apache server.
export const API_BASE_URL = import.meta.env.DEV
  ? ""
  : productionApiUrl.replace(/\/$/, "");
