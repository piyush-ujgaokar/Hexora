import assert from "node:assert/strict";
import test from "node:test";
import { createAutosave } from "../src/utils/autosave.js";
import { formatCode } from "../src/utils/formatCode.js";

test("typing is debounced per file, including deletion of all text", async context => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const writes = [];
  const queue = createAutosave({
    write: async file => writes.push(file), onDraft() {}, onSaved() {},
  });
  queue.edit("a", "first");
  context.mock.timers.tick(500);
  queue.edit("a", "latest");
  queue.edit("b", "");
  context.mock.timers.tick(799);
  assert.equal(writes.length, 0);
  context.mock.timers.tick(1);
  assert.deepEqual(writes, [{ id: "a", content: "latest" }, { id: "b", content: "" }]);
  await queue.flushAll();
  assert.equal(queue.hasPending(), false);
});

test("edits made during a save are written in order before a tab closes", async () => {
  const writes = [];
  const saved = [];
  const first = Promise.withResolvers();
  const queue = createAutosave({
    write: file => {
      writes.push(file.content);
      if (writes.length === 1) return first.promise;
    },
    onDraft() {},
    onSaved: (_id, content) => saved.push(content),
  });
  queue.edit("a", "one");
  const inFlight = queue.flush("a");
  queue.edit("a", "two");
  const closing = queue.flush("a");
  assert.deepEqual(writes, ["one"]);
  first.resolve();
  assert.deepEqual(await Promise.all([inFlight, closing]), [true, true]);
  assert.deepEqual(saved, ["one", "two"]);
  assert.equal(queue.hasPending(), false);
});

test("a failed save keeps the draft available for retry", async () => {
  let offline = true;
  let draft;
  let saved;
  const queue = createAutosave({
    write: async () => { if (offline) throw new Error("Offline"); },
    onDraft: (_id, value) => { draft = value; },
    onSaved: (_id, content) => { saved = content; },
  });
  queue.edit("a", "draft");
  assert.equal(await queue.flush("a"), false);
  assert.deepEqual(draft, { content: "draft", status: "error" });
  offline = false;
  assert.equal(await queue.flush("a"), true);
  assert.equal(saved, "draft");
  assert.equal(draft, null);
});

test("Prettier formats with filename-specific parsers and returns a cursor offset", async () => {
  for (const [name, source] of [
    ["app.jsx", "const App=()=> <div/>"], ["app.tsx", "const n:number=1"],
    ["data.json", '{"n":1}'], ["data.jsonc", '{"n":1,}'],
    ["index.html", "<div><p>text</p></div>"], ["app.css", "a{color:red}"],
    ["app.scss", "$a:red;a{color:$a}"], ["app.less", "@a:red;a{color:@a}"],
    ["README.md", "# Title"], ["config.yaml", "name: test"],
  ]) {
    const { formatted, cursorOffset } = await formatCode(name, source, 1);
    assert.notEqual(formatted, source, name);
    assert.ok(cursorOffset >= 0 && cursorOffset <= formatted.length, name);
  }
  await assert.rejects(formatCode("invalid.js", "let =", 0));
  await assert.rejects(formatCode("notes.txt", "text", 0), /file type/);
});
