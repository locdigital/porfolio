// WebAssembly streaming errors can surface as rejected promises inside the
// worker without firing Worker.onerror in the page. Forward them immediately.
self.addEventListener("unhandledrejection", event => {
  event.preventDefault();
  self.postMessage({ type: "engine-error" });
});

// Stockfish resolves its .wasm relative to the worker URL, not the imported JS.
importScripts(self.location.pathname.replace(/\.js$/, ".engine.js"));
