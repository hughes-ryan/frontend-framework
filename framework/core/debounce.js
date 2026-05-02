export function debounce(fn, delay) {
  let timer = null;
  return function (e) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(e), delay);
  };
}
