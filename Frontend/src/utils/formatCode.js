const parserByExtension = new Map(Object.entries({
  js: "babel", jsx: "babel", mjs: "babel", cjs: "babel",
  ts: "typescript", tsx: "typescript", mts: "typescript", cts: "typescript",
  json: "json", jsonc: "jsonc", html: "html", htm: "html",
  css: "css", scss: "scss", less: "less", md: "markdown",
  markdown: "markdown", yaml: "yaml", yml: "yaml",
}));

function loadPlugins(parser) {
  switch (parser) {
    case "babel":
    case "json":
    case "jsonc":
      return Promise.all([import("prettier/plugins/babel"), import("prettier/plugins/estree")]);
    case "typescript":
      return Promise.all([import("prettier/plugins/typescript"), import("prettier/plugins/estree")]);
    case "html":
      return Promise.all([import("prettier/plugins/html"), import("prettier/plugins/babel"),
        import("prettier/plugins/estree"), import("prettier/plugins/postcss")]);
    case "markdown":
      return Promise.all([import("prettier/plugins/markdown")]);
    case "yaml":
      return Promise.all([import("prettier/plugins/yaml")]);
    default:
      return Promise.all([import("prettier/plugins/postcss")]);
  }
}

export async function formatCode(filename, code, cursorOffset, endOfLine = "auto") {
  const parser = parserByExtension.get(filename.toLowerCase().split(".").pop());
  if (!parser) throw new Error("Prettier does not support this file type.");
  const [prettier, plugins] = await Promise.all([import("prettier/standalone"), loadPlugins(parser)]);
  return prettier.formatWithCursor(code, { filepath: filename, parser, plugins, cursorOffset, endOfLine });
}
