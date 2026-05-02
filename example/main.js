import { apiGet, init, setInitialState } from "../framework/index.js";

import { App } from "./App.js";
import { defaultDataState } from "./state/defaultDataState.js";
import { initialUiState } from "./state/initialUiState.js";

const rootElement = document.getElementById("root");
let stateToUse = { ...defaultDataState, ...initialUiState };
try {
  const data = await apiGet("/api/state");
  stateToUse = {
    ...defaultDataState,
    ...initialUiState,
    ...data,
  };
} catch (err) {
  stateToUse = { ...defaultDataState, ...initialUiState };
  console.error(err);
}

setInitialState(stateToUse);
init(App, rootElement);
