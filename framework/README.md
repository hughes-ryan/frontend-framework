# dot-js Frontend Framework Documentation

dot-js is a frontend framework that speeds up the development of interactive, user-facing website interfaces. This document provides detailed information on working with dot-js.

## Table of Contents

- [Architecture](#architecture)
- [Design Principles](#design-pinciples)
- [Installation](#installation)
- [Public API](#public-api)
- [Getting Started](#getting-started)
- [Features](#features)
  - [Application Initialization](#application-initialization)
  - [Virtual DOM & Rendering](#virtual-dom-and-rendering)
  - [State Management](#state-management)
  - [Routing](#routing)
  - [Event Handling](#event-handling)
  - [HTTP Requests](#http-requests)
  - [Performance Optimization](#performance-optimization)
- [Best Practices](#best-practices)
- [Example Project](#example-project)
- [JSDoc Annotation](#jsdoc-annotation)
- [Contributors](#contributors)

## Architecture

### Overview

The framework follows a state-driven architectue, where the application state is the single source of truth. The UI is rendered based on state, and user interactions update the state, triggering re-renders.

### Core Modules

- Initialization (`init`): bootstraps the application, sets render context and attachs global event listeners
- Rendering (`render`, `mount`): converts virtual nodes into DOM elements and mounts them
- DOM Abstraction (`createElement`): creates virtual node objects used to describe UI
- State (`state`): manages global state and triggers rerenders on updates
- Routing (`router`): updates browser history and triggers rerender on navigation
- HTTP (`http`): provides helper methods for API requests
- Utilities (`debounce`): optimizes performance by limiting function execution frequency
- Exports (`index`): exposes the public API

### Rendering Flow

- App → createElement → virtual node → renderElement → mount → DOM
- State updates (setState) → rerender → DOM refresh
- Navigation (navigate / popstate) → rerender

The application returns virtual nodes, which are transformed into real DOM nodes by the render system. Any state or route change triggers a full rerender cycle.

## Design Pinciples

### Separation of concerns

- Different responsibilities are isolated into distinct features of the framework.
- For example, state logic lives in `state`. UI components only render based on state. Event handlers trigger state updates, not DOM changes directly.

### Reusability

- Components or logic can be reused with different inputs
- For example, flexible, input-driven building block (e.g. `createElement`) can be reused by users to construct components tailored to their applications

### Flexibility

- Users can flexibly set up the application to suit their needs.
- For example, event handling can be delegated to parent or managed in the child element, depending on the application and event type.

## Installation

In the terminal:

```bash
git clone https://gitea.kood.tech/baconchan/frontend-framework.git
cd frontend-framework
```

The repository contains:

```text
framework/
example/
```

Use the `framework/` directory inside your project and adjust import paths accordingly.

## Public API

The following framework features are exported through `index.js`. Usage of features are explained in the [Features](#features) section.

```js
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  createElement,
  debounce,
  getState,
  init,
  initRuoter,
  navigate,
  rerender,
  resolveRoute,
  setInitialState,
  setState,
} from "../framework/index.js";
```

## Getting Started

### Step 1: Create the following project structure

```text
project-name/
  main.js
  index.html
framework/
  index.js
```

The `framework/` directory contains the dot-js framework source code.

### Step 2: Create `index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Demo</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.js"></script>
  </body>
</html>
```

### Step 3: Create `main.js`

```js
import { init, createElement } from "../framework/index.js";

function App() {
  return createElement("h1", null, "Hello World");
}

init(App, document.getElementById("root"));
```

### Step 4: Run the Application

Open `index.html` using a local development server (e.g. Live Server in VS Code).

## Features

### Application Initialization

Use `init(App, rootElement)` to start the application.

##### Example

```js
init(App, document.getElementById("root"));
```

> `init()` also takes a third optional parameter `options` . This allows users to define routes and routing behaviour.<br>
> An example can be found in the [Route-based Rendering](#route-based-rendering) section

During initialization, the framework:

- stores the application render context
- mounts and renders the initial UI
- attaches delegated event listeners to the root element
- listens for `popstate` events to support browser navigation

### Virtual DOM and Rendering

The framework uses a virtual node system to describe the UI.

#### Creating elements

`createElement(tag, props, ...children)` returns a virtual node that represents a DOM element:

##### Example

```js
const element = createElement(
  "div",
  { class: "container" },
  "I am a container",
);
```

- `tag` defines the HTML element (e.g. `h1`, `div`)
- `props` is an object of attributes or event handlers
- `children` are nested elements or text
  - `children` can be strings, numbers or other virutal nodes:

##### Example

```js
const element = createElement(
  "div",
  {},
  "Hello World!",
  createElement("p", {}, "Description"),
);
```

#### Rendering

Virtual nodes are converted into real DOM elements through the rendering system.
The rendering system:

- converts virtual nodes into DOM elements
- Recursively renders nested children
- attaches rendered nodes to the application root
- rebuilds the UIs during rerenders

Rerender occurs automatically when application state or routes change.

The rendering system supports multiple virutal node types:

- strings and numbers are rendered as text nodes
- `null`, `undefined` and boolean values are ignored
- object virtual nodes are rendered as DOM elements

Properties beginning with `on` are treated as event handlers, while others are rendered as standard HTML attributes

##### Example

```js
const element = createElement(
  "button",
  { class: "button", onClick: handleClick },
  "Click me",
);
```

### State Management

The framework provides a global in-memory state system for sharing data across components and pages.

#### Initializing state

Use `setInitialState(initalState)` to define the initial application state.

##### Example

```js
setInitialState({ count: 0 });
```

#### Accessing state

Use `getState()` to retrieve the current state.

##### Example

```js
const state = getState();
```

#### Updating state

Use `setState(update)` to update the application state

##### Example

```js
setState({ count: 1 });
```

`setState(update)` also supports functional updates using the previous state.

##### Example

```js
setState((prev) => ({
  count: prev.count + 1,
}));
```

State updates automatically trigger rerender to refresh the UI.

#### Shared State

Because state is stored globally, it can be shared between components and pages.

### Routing

The framework provides a lightweight routing system based on the browser History API.

#### Navigation

Use `navigate(path)` to change the current route programmatically.

##### Example

```js
navigate("/about");
```

`navigate(path)` updates the browser URL and triggers rerender.

#### Route-based Rendering

Applications can render different UI using `resolveRoute()` if routes are provided as the third parameter in `init()`:

##### Example

```js
import { resolveRoute } from "../framework/index.js";
import { Home } from "./pages/Home.js";
import { Project } from "./pages/Project.js";
import { NotFound } from "./pages/NotFound.js";

const rootElement = document.getElementById("root");

// resolveRoute renders the current route based on globalThis.location.pathname.
function App() {
  return resolveRoute();
}

// init() take routes in its options
init(App, rootElement, {
  routes: {
    "/": Home,
    "/project/:id": Project,
  },
  routesOptions: {
    notFoundComponent: NotFound,
  },
});
```

#### Browser Navigation Support

The framework listens for `popstate` event to support browser back and forward navigation. When the URL changes through browser navigation, the application automatically rerenders.

### Event Handling

The framework supports both direct and delegated event handling. Event handlers are registered through properties beginning with `on`.

##### Example

```js
const element = createElement(
  "button",
  { onClick: () => console.log("Clicked") },
  "Click Me",
);
```

#### Direct Event Handling

By default, event listeners are attached directly to the rendered element.

#### Delegated Event Handling

Event handling can optionally be delegated to parent elements.

##### Example

```js
const element = createElement(
  "button",
  { onClick: handleClick, delegate: true },
  "Click Me",
);
```

Delegated events are handled through listeners attached to the application root element. This reduces the number of individual DOM listeners and improves scalability for large applications.

When an event occurs:

1. The framework checks the target element for a matching handler
2. If no handler is found, the event bubbles manually through parent elements
3. The first matching handler is executed

Supported delegated events include:

- `click`
- `input`
- `change`
- `submit`

#### Event Options

Event behaviours can be customized using `[eventName]Options`.

##### Example

```js
const element = createElement("form", {
  onSubmit: handleSubmit,
  onSubmitOptions: {
    preventDefault: true,
    stopPropagation: true,
  },
});
```

Supported options:

- `preventDefault`
- `stopPropagation`

Both options are `false` by default.

### HTTP Requests

The framework provides helper methods for making HTTP requests to external APIs.
Supported request methods:

- `apiGet(url)`
- `apiPost(url, data)`
- `apiPatch(url, data)`
- `apiDelete(url, data)`

#### GET Request

##### Example

```js
const users = await apiGet("/api/users/");
```

#### POST Request

##### Example

```js
await apiPost("/api/users", {
  name: "John",
});
```

#### Patch Request

##### Example

```js
await apiPatch("/api/users/1", {
  name: "Jane",
});
```

#### Delete Request

##### Example

```js
await apiDelete("/api/users/1");
```

These utilities simplify communication with remote APIs and allow applications to integrate external data into the application state.

### Performance Optimization

#### Debounce

The framework includes a `debounce(fn, delay)` utility to improve performance during high-frequency events.
Debouncing delays function execution until a specified period has passed without additional calls.
This is useful for:

- search inputs
- resize events
- scroll handlers
- API requests trigger by user input

##### Example

```js
const handleSearch = debounce((e) => {
  console.log(e.target.value);
}, 300);

const element = createElement("input", {
  onInput: handleSearch,
});
```

In this example, the handler only executes after the user stops typing for 300ms, reducing unnecessary function executions during rapid fire events.

#### Lazy Rendering

As part of the `createElement` function, if `lazy` is passed as a prop and set to `true`, the component will be rendered lazily.<br>
This is done using an IntersectionObserver that watches for lazy components.<br>
Once a component enters the viewport, the component will then be rendered rather than the moment the page is opened.

##### Example

```js
const element = createElement("li", { lazy: true }, "Dropdown Option");
```

Lazy rendering is useful when you have a lot of components that are not initially visible on the page, such as a dropdown with a lot of options.<br>
This helps reduce loading times and bandwidth for the page as only the initial required elements are rendered.

## Best Practices

### Keep Components Pure

Components should return UI based only on application state and input values. Avoid directly manipulating the DOM inside components or event handlers.

##### Example

```js
function Counter() {
  const state = getState();
  return createElement("h1", {}, `Count: ${state.count}`);
}
```

### Split Large UI Trees into Components

Use reusable component functions to organize complex structure. This could help reduce the visual complexity of reading through a large object with many nested objects.

##### Example

```js
const parent = createElement(
  "div",
  {},
  HeaderComponent(),
  BodyComponent(),
  FooterComponent(),
);
```

### Use Functional State Updates When Depending on Previous State

When new state depends on previous state, use functional updates.

##### Example

```js
setState((prev) => ({
  count: prev.count + 1,
}));
```

This ensures state updates remain predictable.

### Use Debouncing for High-Frequency Events

Use `debounce` for events that fire rapidly, such as search input or window resizing.

##### Example

```js
const handleInput = debounce((e) => {
  console.log(e.target.value);
}, 300);
```

This reduces unnecessary rerenders and improves responsiveness.

### Keep State Centralized

Store shared application data in global state instead of duplicating value across components or pages.
This simplifies rerendering and keeps the UI consistent.

## Example Project

The repository includes an example application in the `example/` directory demonstrating:

- state management
- routing
- event handling
- HTTP requests
- reusable components
- form handling
- debouncing

To start the server, navigate to `example/` and run:

```bash
node server.js
```

## JSDoc Annotation

All functions that the user will interact with have been annotated with JSDocs. When hovering over the function name in your IDE, you will see a description of the function's usage and its required parameters.

## Contributors

- [Bacon Chan](https://github.com/chanbacon)
- [Ryan Hughes](https://github.com/hughes-ryan)
