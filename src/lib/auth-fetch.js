"use client";

export async function getAuthHeaders(extraHeaders = {}) {
  return { ...extraHeaders };
}

export async function authFetch(url, options = {}) {
  const headers = await getAuthHeaders(options.headers || {});
  return fetch(url, {
    ...options,
    headers,
  });
}
