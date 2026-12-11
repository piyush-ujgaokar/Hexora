import { useEffect, useRef, useState } from "react";
import { DiffEditor } from "@monaco-editor/react";
import { X } from "lucide-react";
import { axiosInstance } from "../utils/axiosInstance";
import { editorLanguage } from "../utils/editorDiagnostics";

export default function ChatHistory({ projectId, onClose }) {
  const dialog = useRef(null);
  const [turns, setTurns] = useState([]);
  const [more, setMore] = useState(false);
  const [cursor, setCursor] = useState("");
  const [selected, setSelected] = useState("");
  const [checkpoint, setCheckpoint] = useState(null);
  const [index, setIndex] = useState(0);
  const [listError, setListError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [busy, setBusy] = useState(true);
  const [retry, setRetry] = useState(0);
  const base = "/api/ai/history/" + encodeURIComponent(projectId);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    axiosInstance.get(base, { signal: controller.signal, params: cursor ? { before: cursor } : {}, timeout: 12000 })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setTurns(old => cursor ? [...new Map([...old, ...data.turns].map(t => [t._id, t])).values()] : data.turns);
        setMore(data.more);
        setSelected(id => id || data.turns[0]?._id || "");
        setListError("");
      }).catch(() => { if (!controller.signal.aborted) setListError("Couldn’t load chat history."); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [base, cursor, retry]);
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    axiosInstance.get(base + "/" + selected, { signal: controller.signal, timeout: 12000 })
      .then(({ data }) => {
        if (!controller.signal.aborted) { setCheckpoint(data); setDetailError(""); }
      }).catch(() => { if (!controller.signal.aborted) setDetailError("Couldn’t load this checkpoint."); });
    return () => controller.abort();
  }, [base, selected, retry]);
  const current = checkpoint?.turn._id === selected ? checkpoint : null;
  const change = current?.changes[index];
  return (
    <dialog ref={dialog} aria-labelledby="chat-history-title" onCancel={onClose}
      className="fixed inset-0 m-auto h-[88dvh] w-[min(96vw,76rem)] max-w-none rounded-xl border border-zinc-700 bg-[#111113] p-0 text-zinc-200 backdrop:bg-black/70">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <h2 id="chat-history-title" className="font-semibold">AI chat history</h2>
          <button aria-label="Close history" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <aside className="max-h-36 overflow-y-auto border-b border-zinc-800 p-2 sm:max-h-none sm:w-64 sm:shrink-0 sm:border-r">
            {turns.map(t => <button key={t._id} aria-pressed={selected === t._id}
              onClick={() => { setSelected(t._id); setIndex(0); setDetailError(""); }}
              className="mb-1 block w-full rounded px-3 py-2 text-left hover:bg-white/5 aria-pressed:bg-sky-900/40">
              <span className="block truncate text-sm">{t.prompt}</span>
              <time className="text-xs text-zinc-400">{new Date(t.createdAt).toLocaleString()}</time>
            </button>)}
            {busy && <p className="p-2 text-sm">Loading history…</p>}
            {listError && <p role="alert">{listError} <button onClick={() => setRetry(n => n+1)}>Retry</button></p>}
            {!busy && !listError && !turns.length && <p className="p-2 text-sm">Your next AI chat will appear here.</p>}
            {more && !busy && <button className="p-2 text-sm text-sky-300" onClick={() => { setBusy(true); setCursor(turns.at(-1)._id); }}>Older checkpoints</button>}
          </aside>
          <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 p-3">
            {detailError ? <p role="alert">{detailError} <button onClick={() => setRetry(n => n+1)}>Retry</button></p> :
              selected && !current && <p>Loading checkpoint…</p>}
            {current && <>
              <div className="max-h-36 overflow-y-auto">
                <h3 className="whitespace-pre-wrap font-medium">{current.turn.prompt}</h3>
                <p className="whitespace-pre-wrap text-sm text-zinc-300">{current.turn.reply}</p>
                {current.turn.status !== "complete" && <p className="text-xs text-amber-300">{{ running: "In progress", partial: "Some edits could not be recorded", interrupted: "Interrupted" }[current.turn.status]} · Recorded changes shown
                  <button className="ml-2 underline" onClick={() => setRetry(n => n+1)}>Refresh</button></p>}
              </div>
              {change ? <>
                <select aria-label="File change" className="rounded bg-zinc-800 p-2 text-sm" value={index} onChange={e => setIndex(Number(e.target.value))}>
                  {current.changes.map((c,i) => <option key={c._id} value={i}>{i+1}. {c.operation} · {c.previousName && c.previousName !== c.name ? c.previousName + " → " : ""}{c.name}</option>)}
                </select>
                {change.operation !== "Created folder" && <>
                  <p className="text-xs text-zinc-400">Before → After · Removed lines in red, added lines in green</p>
                  <div className="min-h-0 flex-1"><DiffEditor key={change._id} theme="vs-dark" language={editorLanguage({ name: change.name })} original={change.before ?? ""} modified={change.after ?? ""}
                    options={{ readOnly: true, originalEditable: false, automaticLayout: true, minimap: { enabled: false }, renderSideBySide: true, ignoreTrimWhitespace: false }} /></div>
                </>}
              </> : <p className="text-sm text-zinc-400">No file changes recorded for this turn.</p>}
            </>}
          </section>
        </div>
      </div>
    </dialog>
  );
}
