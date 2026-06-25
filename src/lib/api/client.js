const DEFAULT_API_URL = "http://localhost:5000/api";
async function apiClient(endpoint, options = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("xtra-auth-token") : null;
  const baseUrl = DEFAULT_API_URL;
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  let url = `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  if (options.params) {
    const searchParams = new URLSearchParams();
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== void 0 && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }
  const config = {
    ...options,
    headers,
  };
  try {
    const response = await fetch(url, config);
    if (response.status === 204) {
      return null;
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const errorMessage = data?.message || `HTTP error! Status: ${response.status}`;
      throw new Error(errorMessage);
    }
    return data;
  } catch (error) {
    console.error(`API Client Error [${url}]:`, error);
    throw error;
  }
}
apiClient.get = (endpoint, options) => apiClient(endpoint, { ...options, method: "GET" });
apiClient.post = (endpoint, body, options) =>
  apiClient(endpoint, {
    ...options,
    method: "POST",
    body: body ? JSON.stringify(body) : void 0,
  });
apiClient.put = (endpoint, body, options) =>
  apiClient(endpoint, {
    ...options,
    method: "PUT",
    body: body ? JSON.stringify(body) : void 0,
  });
apiClient.delete = (endpoint, options) => apiClient(endpoint, { ...options, method: "DELETE" });
export { apiClient };
