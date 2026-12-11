import MonacoEditor from "@monaco-editor/react";
import { Check, Circle, CircleX, Loader2, Save, TriangleAlert, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { getFileIcon } from "../utils/customizeIcon";
import { formatCode } from "../utils/formatCode";
import { configureDiagnostics, editorLanguage, supportsDiagnostics, watchDiagnostics } from "../utils/editorDiagnostics";

function FilePanel({ file, draft, autosave }) {
  const editorRef = useRef(null);
  const [formatError, setFormatError] = useState("");
  const [problems, setProblems] = useState([]);
  const language = editorLanguage(file);
  const canValidate = supportsDiagnostics(language);
  const errorCount = problems.filter(problem => problem.kind === "Error").length;
  const warningCount = problems.length - errorCount;
  const { icon: Icon, color } = getFileIcon(file.name);
  const status = draft?.status ?? "saved";
  const saveLabel = { saved: "Saved", saving: "Saving…", pending: "Save now", error: "Save failed · Retry" }[status];

  async function format(editor) {
    const model = editor.getModel();
    if (!model) return;
    const version = model.getVersionId();
    const stillCurrent = () => !model.isDisposed() && model.getVersionId() === version;
    setFormatError("");
    try {
      const source = model.getValue();
      const offset = model.getOffsetAt(editor.getPosition());
      const endOfLine = model.getEOL() === "\r\n" ? "crlf" : "lf";
      const { formatted, cursorOffset } = await formatCode(file.name, source, offset, endOfLine);
      if (!stillCurrent() || formatted === source) return;
      editor.pushUndoStop();
      editor.executeEdits("prettier", [{ range: model.getFullModelRange(), text: formatted }]);
      editor.setPosition(model.getPositionAt(cursorOffset));
      editor.pushUndoStop();
    } catch (error) {
      if (stillCurrent()) setFormatError(error.message.split("\n")[0]);
    }
  }

  function mount(editor, monaco) {
    editorRef.current = editor;
    if (canValidate) watchDiagnostics(editor.getModel(), monaco, setProblems);
    editor.addAction({
      id: "ide.formatWithPrettier",
      label: "Format with Prettier",
      keybindings: [monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF],
      precondition: "editorTextFocus",
      run: format,
    });
  }

  function goToProblem(problem) {
    const editor = editorRef.current;
    editor.setSelection(problem);
    editor.revealRangeInCenterIfOutsideViewport(problem);
    editor.focus();
  }

  return (
    <>
      <div className="flex min-h-10 shrink-0 items-center gap-3 border-b border-white/[0.06] px-4 text-xs text-zinc-400">
        <Icon size={14} className={color} />
        <span className="min-w-0 truncate text-[13px]">{file.name}</span>
        <button
          type="button"
          title="Format with Prettier (Shift + Alt / Option + F)"
          onClick={() => {
            const editor = editorRef.current;
            if (editor) {
              editor.focus();
              void format(editor);
            }
          }}
          className="cursor-pointer rounded px-2 py-1 text-zinc-300 hover:bg-white/10"
        >
          Format
        </button>
        <button
          type="button"
          disabled={status === "saved" || status === "saving"}
          onClick={() => autosave.flush(file._id)}
          className="flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-sky-300 enabled:cursor-pointer enabled:hover:bg-white/10"
        >
          {status === "saving" ? <Loader2 size={13} className="animate-spin" /> :
            status === "saved" ? <Check size={13} /> : <Save size={13} />}
          <span role="status">{saveLabel}</span>
        </button>
      </div>
      {formatError && <div role="alert" className="px-4 py-1 text-xs text-amber-300">{formatError}</div>}
      <div className="min-h-0 flex-1">
        <MonacoEditor
          height="100%"
          theme="vs-dark"
          path={`file:///workspace/${encodeURIComponent(file._id)}/${encodeURIComponent(file.name)}`}
          language={language}
          value={draft?.content ?? file.content ?? ""}
          onMount={mount}
          beforeMount={configureDiagnostics}
          onChange={(value) => {
            setFormatError("");
            autosave.edit(file._id, value ?? "");
          }}
          options={{
            fontSize: 14, automaticLayout: true, minimap: { enabled: false },
            wordWrap: "on", scrollBeyondLastLine: false, padding: { top: 12 },
          }}
        />
      </div>
      {canValidate && (
        <details className="shrink-0 border-t border-white/10 bg-[#111113] text-xs text-zinc-300">
          <summary className="cursor-pointer px-3 py-2 focus-visible:outline-sky-400">
            <span className="ml-1 inline-flex items-center gap-3 align-middle">
              <span className="font-medium">Problems</span>
              <span className="inline-flex items-center gap-1">
                <CircleX size={13} className="text-red-400" /> {errorCount} {errorCount === 1 ? "error" : "errors"}
              </span>
              <span className="inline-flex items-center gap-1">
                <TriangleAlert size={13} className="text-amber-400" /> {warningCount} {warningCount === 1 ? "warning" : "warnings"}
              </span>
            </span>
          </summary>
          <div className="max-h-32 overflow-y-auto border-t border-white/5" aria-label={`Problems in ${file.name}`}>
            {problems.length === 0 && <p className="px-4 py-2 text-zinc-400">No errors or warnings reported.</p>}
            {problems.map((problem, index) => (
              <button
                key={`${problem.startLineNumber}-${problem.startColumn}-${index}`}
                type="button"
                onClick={() => goToProblem(problem)}
                className="flex w-full items-baseline gap-2 px-4 py-1.5 text-left hover:bg-white/5 focus-visible:bg-white/10"
              >
                <span className={problem.kind === "Error" ? "text-red-400" : "text-amber-400"}>{problem.kind}</span>
                <span className="min-w-0 flex-1 break-words">{problem.message}</span>
                <span className="shrink-0 text-zinc-400">Ln {problem.startLineNumber}, Col {problem.startColumn}</span>
              </button>
            ))}
          </div>
        </details>
      )}
    </>
  );
}

export default function Editor({ activeTab, openTabs, onSelect, onClose, drafts, autosave }) {
  if (!activeTab) return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0a0a0c] text-zinc-600">
      <Circle size={22} className="text-zinc-700" />
      <span className="text-sm font-medium text-zinc-400">No File Open</span>
      <span className="text-xs">Select a file from Explorer to start editing</span>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-[#0a0a0c]">
      <div className="flex h-10 shrink-0 items-center overflow-x-auto border-b border-white/[0.06] bg-[#111113]/90">
        <AnimatePresence initial={false}>
          {openTabs.map(tab => {
            const active = activeTab._id === tab._id;
            const { icon: Icon, color } = getFileIcon(tab.name);
            return (
              <motion.div
                key={tab._id}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => onSelect(tab._id)}
                className={`group relative flex h-full cursor-pointer items-center gap-2 whitespace-nowrap border-r border-white/[0.05] px-3.5 ${active ? "bg-[#0a0a0c] text-white" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                <Icon size={14} className={color} />
                <span className="text-[13px]">{tab.name}</span>
                {drafts[tab._id] && <span aria-label="Unsaved changes" className="h-1.5 w-1.5 rounded-full bg-amber-400" />}
                <button
                  aria-label={`Close ${tab.name}`}
                  onClick={event => {
                    event.stopPropagation();
                    void onClose(tab._id);
                  }}
                  className="cursor-pointer rounded p-0.5 text-zinc-500 opacity-0 hover:bg-white/10 hover:text-white group-hover:opacity-100 focus:opacity-100"
                >
                  <X size={13} />
                </button>
                {active && <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-sky-400 to-violet-400" />}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <FilePanel key={activeTab._id + "/" + activeTab.name} file={activeTab} draft={drafts[activeTab._id]} autosave={autosave} />
    </div>
  );
}
