/**
 * Delays a function's execution by a specified time (ms) without additional calls.
 * @param fn - Function to be debounced.
 * @param delay - Time in milliseconds to delay the function's execution by.
 */
export function debounce(fn, delay) {
  let timer = null;
  return function (e) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(e), delay);
  };
}
