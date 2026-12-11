// A file can have one request in flight while typing continues in its draft.
export function createAutosave({ write, onDraft, onSaved, delay = 800 }) {
  const pending = new Map();
  let revision = 0;

  async function drain(id, entry) {
    while (true) {
      clearTimeout(entry.timer);
      const content = entry.content;
      onDraft(id, { content, status: "saving" });
      try {
        await write({ id, content });
      } catch {
        entry.request = null;
        onDraft(id, { content: entry.content, status: "error" });
        return false;
      }

      revision++;
      onSaved(id, content);
      if (entry.content === content) {
        clearTimeout(entry.timer);
        pending.delete(id);
        onDraft(id, null);
        return true;
      }
    }
  }

  function flush(id) {
    const entry = pending.get(id);
    if (!entry) return Promise.resolve(true);
    entry.request ??= drain(id, entry);
    return entry.request;
  }

  function edit(id, content) {
    const entry = pending.get(id) ?? {};
    pending.set(id, entry);
    entry.content = content;
    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => flush(id), delay);
    onDraft(id, { content, status: "pending" });
  }

  return {
    edit,
    flush,
    flushAll: () => Promise.all(Array.from(pending.keys(), flush)),
    hasPending: () => pending.size > 0,
    getRevision: () => revision,
  };
}
