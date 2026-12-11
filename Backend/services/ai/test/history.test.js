import test from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { fileTools } from "../src/graph/tools.js";
import { readCheckpoint, Turn, Change } from "../src/controllers/history.js";

test("successful AI tools record each actual revision, including empty content and deletion", async t => {
  let stored;
  const edits = [];
  t.mock.method(axios, "post", async (url, data) => {
    if (url.endsWith("/create-file")) {
      stored = { _id: "file1", type: "file", name: data.name, content: data.content };
      return { data: { file: stored } };
    }
    assert.equal(data.capturePrevious, true);
    assert.equal(data.projectId, "project1");
    const previous = stored;
    stored = { ...previous, name: data.name, content: data.content };
    return { data: { previous, file: stored } };
  });
  t.mock.method(axios, "delete", async (url, config) => {
    assert.equal(config.params.projectId, "project1");
    assert.equal(config.headers["x-user-id"], "owner");
    return { data: { file: stored } };
  });
  const tools = Object.fromEntries(fileTools({ projectId: "project1", userId: "owner", recordChange: c => edits.push(c) }).map(tool => [tool.name, tool]));
  await tools.create_file.invoke({ name: "app.js", parentId: null, content: "first" });
  await tools.update_file.invoke({ fileId: "file1", name: "app.js", content: "" });
  await tools.update_file.invoke({ fileId: "file1", name: "main.js", content: "last" });
  await tools.delete_file.invoke({ fileId: "file1" });
  assert.deepEqual(edits.map(c => [c.operation, c.before, c.after]), [
    ["Created", undefined, "first"], ["Updated", "first", ""], ["Updated", "", "last"], ["Deleted", "last", undefined],
  ]);
  assert.equal(edits[2].previousName, "app.js");
});

test("checkpoint details require the same owner and project before loading any code", async t => {
  const id = "0123456789abcdef01234567";
  t.mock.method(Turn, "findOne", filter => ({ lean: async () =>
    filter.owner === "owner" && filter.projectId === "project" && filter._id === id ? { _id: id } : null }));
  const changes = t.mock.method(Change, "find", filter => {
    assert.equal(filter.turn, id);
    return { sort: () => ({ lean: async () => [{ after: "code" }] }) };
  });
  const res = { sendStatus(code) { this.code = code; }, json(data) { this.data = data; } };
  for (const [owner, projectId] of [["other", "project"], ["owner", "other"]]) {
    await readCheckpoint({ headers: { "x-user-id": owner }, params: { id, projectId } }, res);
    assert.equal(res.code, 404);
  }
  assert.equal(changes.mock.callCount(), 0);
  await readCheckpoint({ headers: { "x-user-id": "owner" }, params: { id, projectId: "project" } }, res);
  assert.deepEqual(res.data.changes, [{ after: "code" }]);
});
