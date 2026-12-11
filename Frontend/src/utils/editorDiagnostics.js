const languages = new Map(Object.entries({
  js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript",
  ts: "typescript", tsx: "typescript", mts: "typescript", cts: "typescript",
  json: "json", css: "css", scss: "scss", less: "less", html: "html", htm: "html",
}));

export function editorLanguage(file) {
  const extension = file.name.toLowerCase().split(".").pop();
  return languages.get(extension) ?? languages.get(file.language) ?? file.language ?? "plaintext";
}

export function supportsDiagnostics(language) {
  return ["javascript", "typescript", "json", "css", "scss", "less", "html"].includes(language);
}

export function configureDiagnostics(monaco) {
  const ts = monaco.typescript ?? monaco.languages.typescript;
  for (const defaults of [ts.javascriptDefaults, ts.typescriptDefaults]) {
    const options = defaults.getCompilerOptions();
    if (options.jsx !== ts.JsxEmit.Preserve) {
      defaults.setCompilerOptions({ ...options, jsx: ts.JsxEmit.Preserve });
    }
  }
}

// Monaco supplies highlighting and completion for HTML. Its standalone HTML service
// does not report mismatched tags, so parse the buffer using the existing HTML parser.
function watchHtml(model, monaco) {
  let timer;
  async function validate() {
    const version = model.getVersionId();
    const source = model.getValue();
    const { parsers } = await import("prettier/plugins/html");
    let markers = [];
    try {
      await parsers.html.parse(source, { parser: "html" });
    } catch (error) {
      if (!error.loc) throw error;
      const { start, end = start } = error.loc;
      markers = [{
        severity: monaco.MarkerSeverity.Error,
        message: error.message,
        startLineNumber: start.line, startColumn: start.column,
        endLineNumber: end.line, endColumn: end.column,
      }];
    }
    if (!model.isDisposed() && model.getVersionId() === version) {
      monaco.editor.setModelMarkers(model, "html-syntax", markers);
    }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      void validate().catch(error => console.error("Unable to check HTML syntax", error));
    }, 300);
  }
  schedule();
  const changes = model.onDidChangeContent(schedule);
  model.onWillDispose(() => {
    clearTimeout(timer);
    changes.dispose();
  });
}

export function watchDiagnostics(model, monaco, onChange) {
  function readMarkers() {
    const problems = monaco.editor.getModelMarkers({ resource: model.uri })
      .filter(marker => marker.severity === monaco.MarkerSeverity.Error || marker.severity === monaco.MarkerSeverity.Warning)
      .sort((a, b) => a.startLineNumber - b.startLineNumber || a.startColumn - b.startColumn || b.severity - a.severity)
      .map(marker => ({ ...marker, kind: marker.severity === monaco.MarkerSeverity.Error ? "Error" : "Warning" }));
    onChange(problems);
  }
  const subscription = monaco.editor.onDidChangeMarkers(resources => {
    if (resources.some(uri => uri.toString() === model.uri.toString())) readMarkers();
  });
  model.onWillDispose(() => subscription.dispose());
  readMarkers();
  if (model.getLanguageId() === "html") watchHtml(model, monaco);
}
