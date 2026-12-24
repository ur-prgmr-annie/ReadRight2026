const configuredApiRoot = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const apiRoot = configuredApiRoot || (import.meta.env.DEV ? "http://localhost:3000" : "");

export const apiUrl = (path) => {
  if (!apiRoot) {
    throw new Error("The app backend is not configured. Set VITE_API_URL to the deployed API server URL.");
  }
  return `${apiRoot}${path.startsWith("/") ? path : `/${path}`}`;
};

export const apiFetch = async (path, options = {}) => {
  const method = String(options.method || "GET").toUpperCase();
  const canRetry = method === "GET";
  const maxAttempts = canRetry ? 3 : 1;
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(apiUrl(path), {
        ...options,
        signal: options.signal || controller.signal,
      });
      if (canRetry && response.status >= 500 && attempt < maxAttempts) {
        await new Promise((resolve) => window.setTimeout(resolve, attempt * 400));
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      if (!canRetry || attempt === maxAttempts || options.signal?.aborted) throw error;
      await new Promise((resolve) => window.setTimeout(resolve, attempt * 400));
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  throw lastError || new Error("The backend request could not be completed.");
};
