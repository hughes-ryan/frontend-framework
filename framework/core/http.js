/**
 * Sends a GET request and returns the parsed JSON response.
 * @template T
 * @param {string} url - The endpoint URL.
 * @returns {Promise<T|null>} The parsed response body, or `null` for `204 No Content`.
 */
export async function apiGet(url) {
  const response = await fetch(url);
  return await handleResponse(response);
}

/**
 * Sends a POST request with a JSON body and returns the parsed JSON response.
 *
 * @template T
 * @param {string} url - The endpoint URL.
 * @param {unknown} data - The payload to serialize as JSON.
 * @returns {Promise<T|null>} The parsed response body, or `null` for `204 No Content`.
 */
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

/**
 * Sends a PATCH request, optionally with a JSON body, and returns the parsed JSON response.
 *
 * @template T
 * @param {string} url - The endpoint URL.
 * @param {unknown} [data] - Optional payload to serialize as JSON.
 * @returns {Promise<T|null>} The parsed response body, or `null` for `204 No Content`.
 */
export async function apiPatch(url, data) {
  const options = { method: "PATCH", headers: {} };
  if (data !== undefined) {
    options.headers["Content-type"] = "application/json";
    options.body = JSON.stringify(data);
  }
  const response = await fetch(url, options);
  return await handleResponse(response);
}

/**
 * Sends a DELETE request and returns the parsed JSON response.
 *
 * @template T
 * @param {string} url - The endpoint URL.
 * @returns {Promise<T|null>} The parsed response body, or `null` for `204 No Content`.
 */
export async function apiDelete(url) {
  const response = await fetch(url, {
    method: "DELETE",
  });
  return await handleResponse(response);
}


/**
 * Validates a fetch response and parses its JSON body.
 *
 * @template T
 * @param {Response} response - The fetch response object.
 * @returns {Promise<T|null>} The parsed response body, or `null` for `204 No Content`.
 * @throws {Error} If the response status is not successful.
 */
function handleResponse(response) {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}