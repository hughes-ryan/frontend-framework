export async function apiGet(url) {
  const response = await fetch(url);
  return await handleResponse(response);
}

export async function apiPost(url, data) {
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
  });
  return await handleResponse(response);
}

export async function apiPatch(url, data) {
  const options = { method: "PATCH", headers: {} };
  if (data !== undefined) {
    options.headers["Content-type"] = "application/json";
    options.body = JSON.stringify(data);
  }
  const response = await fetch(url, options);
  return await handleResponse(response);
}

export async function apiDelete(url) {
  const response = await fetch(url, {
    method: "DELETE",
  });
  return await handleResponse(response);
}

function handleResponse(response) {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}
