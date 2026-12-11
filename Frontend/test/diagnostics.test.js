import assert from "node:assert/strict";
import test from "node:test";
import { editorLanguage, supportsDiagnostics, watchDiagnostics } from "../src/utils/editorDiagnostics.js";

test("the filename selects the validator even for plaintext or renamed files", () => {
  for (const [name, expected] of [["App.jsx", "javascript"], ["View.tsx", "typescript"],
    ["app.CSS", "css"], ["config.json", "json"], ["index.htm", "html"]]) {
    assert.equal(editorLanguage({ name, language: "plaintext" }), expected);
  }
  assert.equal(editorLanguage({ name: "untitled", language: "js" }), "javascript");
  assert.equal(supportsDiagnostics("plaintext"), false);
});

test("only current-file errors and warnings are shown, and corrected markers clear", () => {
  const uri = "file:///workspace/a/app.css";
  let listener, dispose, problems;
  let markers = [
    { severity: 4, startLineNumber: 3, startColumn: 1 },
    { severity: 1, startLineNumber: 1, startColumn: 1 },
    { severity: 8, startLineNumber: 2, startColumn: 1 },
  ];
  const monaco = {
    MarkerSeverity: { Error: 8, Warning: 4 },
    editor: {
      getModelMarkers({ resource }) { assert.equal(resource, uri); return markers; },
      onDidChangeMarkers(fn) { listener = fn; return { dispose() { listener = null; } }; },
    },
  };
  const model = { uri, getLanguageId: () => "css", onWillDispose(fn) { dispose = fn; } };
  watchDiagnostics(model, monaco, result => { problems = result; });
  assert.deepEqual(problems.map(p => p.kind), ["Error", "Warning"]);
  markers = [];
  listener(["file:///workspace/b/app.css"]);
  assert.equal(problems.length, 2);
  listener([uri]);
  assert.deepEqual(problems, []);
  dispose();
  assert.equal(listener, null);
});
