// Only the built-in lesson source is sent here. No user code or remote imports.
import { loadPyodide } from './runtime/pyodide.mjs';
const runtime = loadPyodide({ indexURL: new URL('./runtime/', import.meta.url).href });
self.onmessage = async ({ data }) => {
  try {
    const python = await runtime;
    const output = python.runPython(data);
    self.postMessage({ values: JSON.parse(output) });
  } catch {
    self.postMessage({ error: true });
  }
};
