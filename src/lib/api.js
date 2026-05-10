export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

function joinUrl(path) {
  if (!path) return API_BASE_URL;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getAssetUrl(urlOrAssetId) {
  if (!urlOrAssetId) return "";
  if (urlOrAssetId.startsWith?.("/assets/")) return joinUrl(urlOrAssetId);
  if (urlOrAssetId.startsWith?.("http")) return urlOrAssetId;
  return joinUrl(`/assets/${urlOrAssetId}`);
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const detail =
      typeof payload === "string"
        ? payload
        : payload?.detail || payload?.message || JSON.stringify(payload);
    throw new Error(detail || `Request failed with ${response.status}`);
  }

  return payload;
}

async function request(path, options = {}) {
  const response = await fetch(joinUrl(path), {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  return parseResponse(response);
}

export async function getHealth() {
  try {
    return await request("/health", { method: "GET", cache: "no-store" });
  } catch {
    return request("/", { method: "GET", cache: "no-store" });
  }
}

export function queryRag(userInput, userEmail) {
  return request("/query", {
    method: "POST",
    body: JSON.stringify({
      user_input: userInput,
      user_email: userEmail,
    }),
  });
}

export function ingestDocument(file, userEmail) {
  const formData = new FormData();
  formData.append("file", file);

  return request("/ingest", {
    method: "POST",
    headers: userEmail ? { "X-User-Email": userEmail } : {},
    body: formData,
  });
}

export function listDocuments() {
  return request("/documents", { method: "GET", cache: "no-store" });
}

export function getDocument(documentId) {
  return request(`/documents/${encodeURIComponent(documentId)}`, {
    method: "GET",
    cache: "no-store",
  });
}

export function deleteDocument(documentId) {
  return request(`/documents/${encodeURIComponent(documentId)}`, {
    method: "DELETE",
  });
}

export function getDocumentChunks(documentId) {
  return request(`/documents/${encodeURIComponent(documentId)}/chunks`, {
    method: "GET",
    cache: "no-store",
  });
}

export function getDocumentAssets(documentId) {
  return request(`/documents/${encodeURIComponent(documentId)}/assets`, {
    method: "GET",
    cache: "no-store",
  });
}

export function listTraces() {
  return request("/analytics/traces", { method: "GET", cache: "no-store" });
}

export function getTrace(traceId) {
  return request(`/analytics/traces/${encodeURIComponent(traceId)}`, {
    method: "GET",
    cache: "no-store",
  });
}
