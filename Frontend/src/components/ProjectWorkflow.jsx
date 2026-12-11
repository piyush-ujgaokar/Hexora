import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FileCode2, Globe, Workflow, X } from "lucide-react";
import { cardHeight, cardWidth, connectionPath, layoutWorkflow } from "../utils/workflowLayout";

const colors = { imports: "#a78bfa", loads: "#38bdf8", links: "#34d399", requests: "#fbbf24", "preview loads": "#94a3b8" };

function Diagram({ diagram, onOpenFile }) {
  const prefix = useId();
  const { positions, edges, width, height } = diagram;
  return (
    <div className="relative" style={{ width, height }}>
      <svg className="absolute inset-0" width={width} height={height} aria-label="Directed project connections">
        <defs>
          {Object.entries(colors).map(([kind, color]) => (
            <marker key={kind} id={prefix + kind.replaceAll(" ", "-")} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill={color} />
            </marker>
          ))}
        </defs>
        {edges.map(({ from, to, kind, laneY }) => (
          <path key={JSON.stringify([from, to, kind])} d={connectionPath(positions.get(from), positions.get(to), laneY)}
            fill="none" stroke={colors[kind]} strokeWidth="1.7" markerEnd={`url(#${prefix}${kind.replaceAll(" ", "-")})`}>
            <title>{from} {kind} {to}</title>
          </path>
        ))}
      </svg>
      {[...positions.values()].map(node => {
        const isFile = node.kind === "file";
        const Tag = isFile ? "button" : "div";
        const Icon = isFile ? FileCode2 : Globe;
        const directory = node.id.slice(0, node.id.lastIndexOf("/") + 1) || "/";
        return (
          <Tag key={node.id}
            {...(isFile ? { type: "button", onClick: () => onOpenFile(node.fileId), "aria-label": "Open " + node.id } : {})}
            title={isFile ? node.id : node.detail + " " + node.label}
            style={{ left: node.x, top: node.y, width: cardWidth, height: cardHeight }}
            className={`absolute flex items-center gap-3 rounded-lg border bg-[#15151a] px-3 text-left ${isFile ? "cursor-pointer border-zinc-700 hover:border-sky-400 focus-visible:outline-sky-400" : "border-amber-500/40"}`}>
            <Icon size={16} className={isFile ? "shrink-0 text-sky-300" : "shrink-0 text-amber-300"} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-zinc-100">{node.label}</span>
              <span className="block truncate font-mono text-[10px] text-zinc-400">{isFile ? directory : node.detail}</span>
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

export default function ProjectWorkflow({ tree, drafts, onClose, onOpenFile }) {
  const dialog = useRef(null);
  const [result, setResult] = useState(null);
  const graph = result?.graph;
  const layout = useMemo(() => graph && layoutWorkflow(graph), [graph]);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    const worker = new Worker(new URL("../utils/workflow.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => setResult(data);
    worker.onerror = () => setResult({ error: "The project diagram could not be loaded." });
    worker.postMessage({ tree, drafts });
    return () => worker.terminate();
  }, [tree, drafts]);

  return (
    <dialog ref={dialog} aria-labelledby="workflow-title" onCancel={onClose}
      className="fixed inset-0 m-auto h-[86dvh] w-[min(96vw,80rem)] max-w-none overflow-hidden rounded-xl border border-zinc-700 bg-[#0e0e12] p-0 text-zinc-200 shadow-2xl backdrop:bg-black/70">
      <div className="flex h-full flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-zinc-800 px-5 py-4">
          <div>
            <h2 id="workflow-title" className="flex items-center gap-2 font-semibold"><Workflow size={18} className="text-sky-400" />Project workflow</h2>
            <p className="mt-1 text-xs text-zinc-400">Follow the arrows to see what each file uses. Select a file to open it.</p>
          </div>
          <button type="button" aria-label="Close workflow" onClick={onClose} className="cursor-pointer rounded p-1.5 hover:bg-white/10"><X size={18} /></button>
        </header>
        {!result && <p role="status" className="p-5 text-sm text-zinc-400">Reading project files…</p>}
        {result?.error && <p role="alert" className="p-5 text-sm text-amber-300">{result.error}</p>}
        {graph && (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-zinc-800 px-5 py-2 text-xs text-zinc-400">
              <span>{graph.edges.length} {graph.edges.length === 1 ? "connection" : "connections"}</span>
              {Object.entries(colors).filter(([kind]) => graph.edges.some(edge => edge.kind === kind)).map(([kind, color]) => (
                <span key={kind} className="inline-flex items-center gap-1.5"><span style={{ background: color }} className="h-0.5 w-4" />{kind}</span>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-auto" style={{ backgroundImage: "radial-gradient(#26262e 1px, transparent 1px)", backgroundSize: "18px 18px" }}>
              {layout.diagrams.map(diagram => <Diagram key={diagram.positions.keys().next().value} diagram={diagram} onOpenFile={onOpenFile} />)}
              {layout.isolated.length > 0 && (
                <section className="px-5 py-4">
                  <h3 className="mb-2 text-xs font-medium text-zinc-400">Files without detected connections</h3>
                  <div className="flex flex-wrap gap-2">
                    {layout.isolated.map(node => (
                      <button key={node.id} type="button" onClick={() => onOpenFile(node.fileId)}
                        className="cursor-pointer break-all rounded-md border border-zinc-700 bg-[#15151a] px-2.5 py-1.5 text-xs hover:border-sky-400">{node.id}</button>
                    ))}
                  </div>
                </section>
              )}
              {!graph.nodes.length && <p className="p-5 text-sm text-zinc-400">Add a file to see this project’s workflow.</p>}
            </div>
            {graph.skipped.length > 0 && <details className="max-h-28 overflow-y-auto border-t border-amber-400/20 px-5 py-2 text-xs text-amber-300">
              <summary className="cursor-pointer">Couldn’t fully parse {graph.skipped.length} {graph.skipped.length === 1 ? "file" : "files"}</summary>
              <ul className="mt-1">{graph.skipped.map(path => <li key={path}>{path}</li>)}</ul>
            </details>}
          </>
        )}
      </div>
    </dialog>
  );
}
