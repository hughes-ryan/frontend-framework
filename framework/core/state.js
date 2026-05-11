import { rerender } from "./render.js";

let state = {};

/**
 * Returns the current global state object.
 * @returns {Object}
 */
export function getState() {
  return state;
}

/**
 * Sets the initial global state.
 * @param {Object} initialState - Initial state object.
 * @returns {void}
 */
export function setInitialState(initialState) {
  if (typeof initialState === "object" && initialState !== null) {
    state = initialState;
  } else {
    state = {};
  }
}

/**
 * Merges a partial state update into the current state and triggers a rerender.
 * @param {Object | ((state: Object) => Object)} update - Partial state object or updater function.
 * @returns {void}
 */
export function setState(update) {
  const partial = typeof update === "function" ? update(state) : update;
  state = {
    ...state,
    ...partial,
  };
  rerender();
}
