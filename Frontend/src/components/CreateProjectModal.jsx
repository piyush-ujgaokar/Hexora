import { useState } from "react";
import { Braces, Loader2, X } from "lucide-react";
import { motion } from "motion/react";
import { useDispatch } from "react-redux";
import { createProject } from "../features/api/project";
import { createRootFolder } from "../features/api/file";
import { addNewProject } from "../redux/projectSlice";

const CreateProjectModal = ({ onClose }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const dispatch = useDispatch();

  const handleCreateProject = async (event) => {
    event.preventDefault();
    const projectName = name.trim();
    if (!projectName || loading) return;

    setLoading(true);
    setErrorMessage("");
    try {
      const result = await createProject({
        name: projectName,
        description: description.trim(),
      });
      if (!result?.project?._id) {
        throw new Error("The project could not be created. Please try again.");
      }

      const folderResult = await createRootFolder({
        projectId: result.project._id,
        projectName: result.project.name,
      });
      if (!folderResult?.rootFolder?._id) {
        throw new Error(
          "The project was created, but its workspace folder could not be initialized.",
        );
      }
      dispatch(addNewProject(result.project));
      onClose();
    } catch (error) {
      console.error("Failed to create project:", error);
      setErrorMessage(error?.message || "Couldn't create the project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.button
        type="button"
        onClick={onClose}
        aria-label="Close create project dialog"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 cursor-default bg-[#211b17]/35 backdrop-blur-[2px]"
      />

      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-project-title"
        initial={{ opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative w-full max-w-[470px] overflow-hidden rounded-2xl border border-[#e1d7cb] bg-[#fbf9f5] shadow-[0_24px_70px_-20px_rgba(38,28,21,0.36)] dark:border-white/[0.12] dark:bg-[#211f1c]"
      >
        <div className="flex items-start justify-between border-b border-[#e9e1d7] px-6 py-5 dark:border-white/[0.08] sm:px-7">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f4e4d8] text-[#c96540] dark:bg-[#d66a42]/10 dark:text-[#e8a07f]">
              <Braces size={17} />
            </span>
            <div>
              <h2
                id="create-project-title"
                className="font-serif text-[22px] leading-tight text-[#342a23] dark:text-[#eee7de]"
              >
                New project
              </h2>
              <p className="mt-1 text-[11px] text-[#8d8175] dark:text-[#aaa197]">
                Create a workspace to start building.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-8 w-8 place-items-center rounded-lg text-[#8f8378] transition hover:bg-[#f0e9df] hover:text-[#352c25] dark:text-[#aaa197] dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleCreateProject}>
          <div className="space-y-5 px-6 py-6 sm:px-7">
            <label className="block">
              <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#7f7367] dark:text-[#aaa197]">
                Project name
              </span>
              <input
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrorMessage("");
                }}
                placeholder="e.g. portfolio-site"
                autoFocus
                required
                maxLength={80}
                className="h-11 w-full rounded-lg border border-[#e4dbd0] bg-[#fffdf9] px-3.5 font-mono text-[12px] text-[#3d332b] outline-none transition placeholder:font-sans placeholder:text-[#b2a79b] focus:border-[#d98764] focus:ring-2 focus:ring-[#e65a28]/10 dark:border-white/[0.1] dark:bg-white/[0.035] dark:text-[#eee7de] dark:placeholder:text-[#807970]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#7f7367] dark:text-[#aaa197]">
                Description <span className="normal-case tracking-normal text-[10px] text-[#a99d91]">(optional)</span>
              </span>
              <textarea
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setErrorMessage("");
                }}
                placeholder="What are you building?"
                rows={3}
                maxLength={240}
                className="w-full resize-none rounded-lg border border-[#e4dbd0] bg-[#fffdf9] px-3.5 py-3 text-[12px] leading-5 text-[#3d332b] outline-none transition placeholder:text-[#b2a79b] focus:border-[#d98764] focus:ring-2 focus:ring-[#e65a28]/10 dark:border-white/[0.1] dark:bg-white/[0.035] dark:text-[#eee7de] dark:placeholder:text-[#807970]"
              />
            </label>
            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-[#e7c8b9] bg-[#fff4ee] px-3 py-2 text-[11px] leading-5 text-[#9a5138] dark:border-[#a9654e]/40 dark:bg-[#8d3f2a]/10 dark:text-[#f1b199]"
              >
                {errorMessage}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#e9e1d7] bg-[#f7f3ed] px-6 py-4 dark:border-white/[0.08] dark:bg-white/[0.02] sm:px-7">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-[#e2d8cc] bg-[#fbf9f5] px-3.5 py-2 text-[11px] font-medium text-[#71655a] transition hover:bg-[#f0e9df] disabled:opacity-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#d0c8be] dark:hover:bg-white/[0.08]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || loading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#e65a28] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#d84d1c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <Loader2 size={12} className="animate-spin" />}
              {loading ? "Creating..." : "Create project"}
            </button>
          </div>
        </form>
      </motion.section>
    </div>
  );
};

export default CreateProjectModal;
