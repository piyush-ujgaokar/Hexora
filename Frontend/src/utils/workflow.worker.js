import { buildWorkflow } from "./projectWorkflow.js";

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ graph: await buildWorkflow(data.tree, data.drafts) });
  } catch {
    self.postMessage({ error: "The project diagram could not be built." });
  }
};
