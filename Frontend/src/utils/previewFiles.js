export function selectPreviewFiles(tree) {
  const files = {};
  function visit(items) {
    for (const item of items) {
      if (item.type === "file") {
        if (item.name === "index.html") files.html = item;
        if (item.name.endsWith("css")) files.css = item;
        if (item.name.endsWith("js")) files.js = item;
      }
      if (item.children?.length) visit(item.children);
    }
  }
  visit(tree);
  return files;
}
