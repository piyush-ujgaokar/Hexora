import assert from "node:assert/strict";
import test from "node:test";
import { buildWorkflow } from "../src/utils/projectWorkflow.js";
import { layoutWorkflow } from "../src/utils/workflowLayout.js";

const file = (name, content = "", id = name) => ({ type: "file", name, content, _id: id });
const folder = (name, ...children) => ({ type: "folder", name, children });
const connections = graph => graph.edges.map(e => [e.from, e.kind, e.to].join(" ")).sort();

test("traces a project from HTML to a typed module, a stylesheet asset and an API call", async () => {
  const tree = [{ ...folder("Demo",
    file("index.html", '<script type="module" src="/src/main.tsx"></script><link rel="stylesheet" href="app.css">'),
    folder("src", file("main.tsx", "import { load } from './api'; export const App = () => <button onClick={load}/>;"),
      folder("api", file("index.ts", "export const load = () => fetch('/api/tasks', {method:'POST'});"))),
    file("app.css", '@import "./base.css"; .logo { background: url(./logo.png) }'),
    file("base.css"), file("logo.png")), parentId: null }];
  const graph = await buildWorkflow(tree);
  assert.deepEqual(graph.skipped, []);
  assert.deepEqual(connections(graph), [
    "index.html loads src/main.tsx", "index.html loads app.css", "src/main.tsx imports src/api/index.ts",
    "src/api/index.ts requests request:POST /api/tasks", "app.css loads base.css", "app.css loads logo.png",
  ].sort());
});

test("reads drafts, resolves duplicate basenames by directory and ignores dynamic references and quoted examples", async () => {
  const graph = await buildWorkflow([
    file("app.js", "import './old'", "entry"), folder("a", file("view.js", "", "first")),
    folder("b", file("view.js", "", "second")), file("old.js"),
  ], { entry: { content: [
    'export * from "./a/view"; require("./b/view.js"); import("./a/view");',
    '// import "./old.js";', 'const example = "require(\'./old\')";', 'import(name); import("react");',
  ].join("\n") } });
  assert.deepEqual(connections(graph), ["app.js imports a/view.js", "app.js imports b/view.js"]);
  assert.equal(graph.nodes.find(node => node.id === "b/view.js").fileId, "second");
  const blank = await buildWorkflow([file("app.js", "import './b'"), file("b.js")], { "app.js": { content: "" } });
  assert.deepEqual(blank.edges, []);
});

test("represents inline scripts, navigation and the files automatically injected by Preview", async () => {
  const graph = await buildWorkflow([
    file("index.html", '<a href="about.html#top">About</a><script type="module">import "./lib";</script>'),
    file("about.html"), file("lib.js", "export const lib=1"), file("app.js", "axios.get('/api/orders');"),
    file("theme.css", ".app { color: blue; }"),
  ]);
  assert.deepEqual(connections(graph), [
    "index.html imports lib.js", "index.html links about.html", "index.html preview loads app.js",
    "index.html preview loads theme.css", "app.js requests request:GET /api/orders",
  ].sort());
});

test("lays out cycles, self-imports and disconnected files once, including files with syntax errors", async () => {
  const graph = await buildWorkflow([file("a.js", "import './b';"), file("b.js", "import './a';"),
    file("self.js", "import './self';"), file("broken.js", "const = ;"), file("notes.txt"),
    folder("node_modules", file("ignored.js"))]);
  const { diagrams, isolated } = layoutWorkflow(graph);
  assert.deepEqual(graph.skipped, ["broken.js"]);
  assert.deepEqual(isolated.map(node => node.id), ["broken.js", "notes.txt"]);
  assert.deepEqual(diagrams.map(d => [...d.positions.keys()]), [["a.js", "b.js"], ["self.js"]]);
  assert.equal(diagrams[0].edges.length, 2);
  assert.deepEqual(layoutWorkflow(await buildWorkflow([])), { diagrams: [], isolated: [] });
});
