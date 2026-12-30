const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
const DEFAULT_TIMEOUT_MS = 4500;

function withTimeout(ms = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { controller, timer };
}

async function parseResponse(response) {
  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok || !payload || payload.ok === false) {
    const error = new Error(payload?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload.data;
}

export async function apiRequest(path, options = {}) {
  const { timeout = DEFAULT_TIMEOUT_MS, headers, body, ...rest } = options;
  const { controller, timer } = withTimeout(timeout);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      credentials: "include",
      signal: controller.signal,
      ...rest,
      body,
      headers: {
        ...(isFormData || body == null ? {} : { "Content-Type": "application/json" }),
        ...headers,
      },
    });
    return await parseResponse(response);
  } finally {
    clearTimeout(timer);
  }
}

export function apiGet(path, options) {
  return apiRequest(path, { ...options, method: "GET" });
}

export function apiPost(path, data, options) {
  return apiRequest(path, {
    ...options,
    method: "POST",
    body: data instanceof FormData ? data : JSON.stringify(data ?? {}),
  });
}

export function apiPut(path, data, options) {
  return apiRequest(path, {
    ...options,
    method: "PUT",
    body: JSON.stringify(data ?? {}),
  });
}

export function apiDelete(path, data, options) {
  return apiRequest(path, {
    ...options,
    method: "DELETE",
    body: data ? JSON.stringify(data) : undefined,
  });
}

export async function probeApi() {
  try {
    await apiGet("/categories.php", { timeout: 2500 });
    return true;
  } catch {
    return false;
  }
}

export function fetchHome() {
  return apiGet("/home.php");
}

export function fetchCategories() {
  return apiGet("/categories.php");
}

export function fetchCategory(slug) {
  return apiGet(`/categories.php?slug=${encodeURIComponent(slug)}`);
}

export function fetchProducts(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiGet(`/products.php${suffix}`);
}

export function fetchProduct(id) {
  return apiGet(`/products.php?id=${encodeURIComponent(id)}`);
}

export function loginAdmin(email, password) {
  return apiPost("/auth/login.php", { email, password }, { timeout: 8000 });
}

export function logoutAdmin() {
  return apiPost("/auth/logout.php", {});
}

export function fetchAdminMe() {
  return apiGet("/auth/me.php", { timeout: 8000 });
}

export function fetchAdminCategories() {
  return apiGet("/admin/categories.php", { timeout: 8000 });
}

export function createAdminCategory(data) {
  return apiPost("/admin/categories.php", data, { timeout: 8000 });
}

export function updateAdminCategory(data) {
  return apiPut("/admin/categories.php", data, { timeout: 8000 });
}

export function deleteAdminCategory(id) {
  return apiDelete(`/admin/categories.php?id=${encodeURIComponent(id)}`, { id }, { timeout: 8000 });
}

export function reorderAdminCategories(ids) {
  return apiPost("/admin/categories.php", { action: "reorder", ids }, { timeout: 8000 });
}

export function fetchAdminProducts(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiGet(`/admin/products.php${suffix}`, { timeout: 8000 });
}

export function createAdminProduct(data) {
  return apiPost("/admin/products.php", data, { timeout: 8000 });
}

export function updateAdminProduct(data) {
  return apiPut("/admin/products.php", data, { timeout: 8000 });
}

export function deleteAdminProduct(id) {
  return apiDelete(`/admin/products.php?id=${encodeURIComponent(id)}`, { id }, { timeout: 8000 });
}

export function fetchAdminHome() {
  return apiGet("/admin/home.php", { timeout: 8000 });
}

export function updateAdminHome(data) {
  return apiPut("/admin/home.php", data, { timeout: 8000 });
}

export async function uploadAdminImage(file, folder) {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  return apiPost("/admin/upload.php", form, { timeout: 20000 });
}

export function resolveMediaUrl(path, fallback = "") {
  if (!path) return fallback;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  return path;
}
