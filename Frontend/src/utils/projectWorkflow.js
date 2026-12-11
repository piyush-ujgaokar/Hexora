import { parsers as javascript } from "prettier/plugins/babel";
import { parsers as markup } from "prettier/plugins/html";
import { parsers as styles } from "prettier/plugins/postcss";
import { selectPreviewFiles } from "./previewFiles.js";

const moduleExtensions = ["js", "jsx", "ts", "tsx", "mjs", "cjs", "mts", "cts", "json"];
const sourceExtensions = new Set(moduleExtensions.filter(ext => ext !== "json"));
const projectOrigin = "https://project.invalid";

// Only traverse syntax nodes. Comments, source locations and quoted examples are not code.
function* syntaxNodes(root) {
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    yield node;
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) {
        for (const item of child) if (item?.type) stack.push(item);
      } else if (child?.type) stack.push(child);
    }
  }
}

function literal(node) {
  if (node?.type === "StringLiteral") return node.value;
  if (node?.type === "TemplateLiteral" && !node.expressions.length) return node.quasis[0].value.cooked;
}

async function scriptReferences(source, extension, add) {
  const parser = /^(?:[mc]?ts|tsx)$/.test(extension) ? "babel-ts" : "babel";
  const ast = await javascript[parser].parse(source, { parser });
  for (const node of syntaxNodes(ast.program)) {
    if (["ImportDeclaration", "ExportNamedDeclaration", "ExportAllDeclaration", "ImportExpression"].includes(node.type)) {
      add("imports", literal(node.source));
    }
    if (node.type !== "CallExpression") continue;
    const [first, options] = node.arguments;
    const url = literal(first);
    if (node.callee.name === "require") add("imports", url);
    if (!url?.startsWith("/") || url.startsWith("//")) continue;
    if (node.callee.name === "fetch") {
      let method = "GET";
      if (options && options.type !== "ObjectExpression") method = "HTTP";
      for (const entry of options?.properties ?? []) {
        if (entry.type === "SpreadElement" || entry.computed) method = "HTTP";
        else if ((entry.key?.name ?? entry.key?.value) === "method") method = literal(entry.value)?.toUpperCase() ?? "HTTP";
      }
      add("requests", url, method);
    } else if (node.callee.object?.name === "axios") {
      const method = node.callee.property?.name;
      if (["get", "post", "put", "patch", "delete", "head", "options"].includes(method)) {
        add("requests", url, method.toUpperCase());
      }
    }
  }
}

async function styleReferences(source, parser, add) {
  const ast = await styles[parser].parse(source, { parser });
  const stack = [ast];
  while (stack.length) {
    const node = stack.pop();
    for (const child of node.nodes ?? []) stack.push(child);
    if (node.type === "css-atrule" && node.name.toLowerCase() === "import") {
      const match = node.params?.text?.match(/^(?:url\(\s*)?(?:"([^"]+)"|'([^']+)'|([^\s)]+))/i);
      if (match) add("loads", match[1] ?? match[2] ?? match[3]);
    }
    if (node.type !== "css-decl" || !node.value?.type) continue;
    for (const value of syntaxNodes(node.value)) {
      if (value.type === "value-func" && value.value.toLowerCase() === "url") {
        const [arg] = value.group?.groups ?? [];
        add("loads", typeof arg === "string" ? arg : arg?.value);
      }
    }
  }
}

async function htmlReferences(source, add) {
  const ast = await markup.html.parse(source, { parser: "html" });
  const stack = [...ast.children];
  while (stack.length) {
    const node = stack.pop();
    for (const child of node.children ?? []) stack.push(child);
    if (node.kind !== "element") continue;
    const attrs = Object.fromEntries(node.attrs.map(attr => [attr.name.toLowerCase(), attr.value]));
    const tag = node.name.toLowerCase();
    if (tag === "a") add("links", attrs.href);
    if (tag === "link") add("loads", attrs.href);
    if (["script", "img", "iframe", "source", "audio", "video"].includes(tag)) add("loads", attrs.src);
    const inline = node.children.map(child => child.value ?? "").join("");
    if (tag === "style") await styleReferences(inline, "css", add);
    if (tag === "script" && !attrs.src && ["", "module", "text/javascript", "application/javascript"].includes(attrs.type ?? "")) {
      await scriptReferences(inline, "js", add);
    }
  }
}

function projectFiles(tree, drafts) {
  const files = new Map();
  function visit(items, parent) {
    for (const item of items) {
      const path = parent ? parent + "/" + item.name : item.name;
      if (item.type === "file") {
        files.set(path, { path, fileId: item._id, content: drafts[item._id]?.content ?? item.content ?? "" });
      } else if (item.name !== "node_modules" && item.name !== ".git") {
        visit(item.children ?? [], path);
      }
    }
  }
  // The file API wraps project contents in a named root folder.
  const [root] = tree;
  visit(tree.length === 1 && root.type === "folder" && root.parentId === null ? root.children ?? [] : tree, "");
  return files;
}

function resolveFile(files, importer, reference, isModule) {
  if (reference.startsWith("#") || reference.startsWith("//") || /^[\w+.-]+:/.test(reference)) return;
  if (isModule && !/^(?:\.{1,2}\/|\/)/.test(reference)) return;
  let path;
  try {
    const base = importer.split("/").map(encodeURIComponent).join("/");
    path = decodeURIComponent(new URL(reference, projectOrigin + "/" + base).pathname.slice(1));
  } catch {
    return;
  }
  if (files.has(path)) return path;
  if (reference.startsWith("/") && files.has("public/" + path)) return "public/" + path;
  if (!isModule) {
    const index = path.replace(/\/?$/, "/") + "index.html";
    if (files.has(index.replace(/^\//, ""))) return index.replace(/^\//, "");
    return;
  }
  for (const prefix of [path, path.replace(/\/$/, "") + "/index"]) {
    for (const ext of moduleExtensions) if (files.has(prefix + "." + ext)) return prefix + "." + ext;
  }
}

export async function buildWorkflow(tree, drafts = {}) {
  const files = projectFiles(tree, drafts);
  const nodes = new Map();
  const edges = new Map();
  const skipped = [];
  for (const { path, fileId } of files.values()) {
    nodes.set(path, { id: path, fileId, label: path.split("/").at(-1), detail: path, kind: "file" });
  }
  for (const { path, content } of files.values()) {
    const extension = path.split(".").pop().toLowerCase();
    function add(kind, reference, method) {
      if (typeof reference !== "string" || !reference.trim()) return;
      let target;
      if (kind === "requests") {
        target = "request:" + method + " " + reference;
        nodes.set(target, { id: target, label: reference, detail: method + " request", kind: "request" });
      } else {
        target = resolveFile(files, path, reference, kind === "imports");
      }
      if (target) edges.set(JSON.stringify([path, target, kind]), { from: path, to: target, kind });
    }
    try {
      if (sourceExtensions.has(extension)) await scriptReferences(content, extension, add);
      else if (["html", "htm"].includes(extension)) await htmlReferences(content, add);
      else if (["css", "scss", "less"].includes(extension)) await styleReferences(content, extension, add);
    } catch {
      skipped.push(path);
    }
  }
  const preview = selectPreviewFiles(tree);
  const byId = new Map([...files.values()].map(file => [file.fileId, file]));
  const entry = byId.get(preview.html?._id);
  if (entry?.content) {
    for (const asset of [preview.css, preview.js]) {
      const target = byId.get(asset?._id);
      if (!target?.content || edges.has(JSON.stringify([entry.path, target.path, "loads"]))) continue;
      const edge = { from: entry.path, to: target.path, kind: "preview loads" };
      edges.set(JSON.stringify([edge.from, edge.to, edge.kind]), edge);
    }
  }
  return { nodes: [...nodes.values()], edges: [...edges.values()], skipped };
}
