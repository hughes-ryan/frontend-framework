import { rerender } from "./render.js";

let state = {};

export function getState() {
  return state;
}

export function setInitialState(initalState) {
  if (typeof initalState === "object" && initalState !== null) {
    state = initalState;
  } else {
    state = {};
  }
}

export function setState(update) {
  const partial = typeof update === "function" ? update(state) : update;
  state = {
    ...state,
    ...partial,
  };
  rerender();
}
