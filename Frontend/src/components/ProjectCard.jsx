import { useState } from "react";
import { ArrowUpRight, Braces, Clock3, Star, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link } from "react-router";
import { deleteProject, toggleStar } from "../features/api/project";
import { setDeleteProject, starProject } from "../redux/projectSlice";

const formatUpdatedAt = (value) => {
  if (!value) return "Recently created";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year:
      date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(date);
};

const ProjectCard = ({ project, activeSession }) => {
  const [loadingStar, setLoadingStar] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dispatch = useDispatch();

  const handleToggleStar = async () => {
    setLoadingStar(true);
    try {
      const data = await toggleStar(project?._id);
      if (data?.project) {
        dispatch(starProject({ project: data.project, activeSession }));
      }
    } finally {
      setLoadingStar(false);
    }
  };

  const handleDelete = async () => {
    setLoadingDelete(true);
    try {
      const data = await deleteProject(project?._id);
      if (data) dispatch(setDeleteProject(project?._id));
    } finally {
      setLoadingDelete(false);
    }
  };

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-xl border border-[#e4dbd0] bg-[#fbf9f5] transition duration-200 hover:-translate-y-0.5 hover:border-[#d7c6b5] hover:shadow-[0_8px_22px_-16px_rgba(54,39,26,0.3)] dark:border-white/[0.09] dark:bg-white/[0.025] dark:hover:border-white/[0.16] dark:hover:bg-white/[0.045]">
      <div className="flex items-start gap-3 p-4 pb-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#e9ded1] bg-[#f4ece2] text-[#c66c47] dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-[#e8a07f]">
          <Braces size={16} />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <Link
            to={`/project/${project?._id}`}
            className="block truncate font-mono text-[12px] font-medium text-[#372e27] transition hover:text-[#bd5431] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e65a28] dark:text-[#eee7de] dark:hover:text-[#f1a181]"
          >
            {project?.name || "untitled-project"}
          </Link>
          <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.12em] text-[#a09488] dark:text-[#978e84]">
            IDE workspace
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleStar}
          disabled={loadingStar}
          aria-label={project?.starred ? "Remove from starred" : "Add to starred"}
          aria-pressed={Boolean(project?.starred)}
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-md transition hover:bg-[#f1e8dd] disabled:cursor-wait disabled:opacity-50 dark:hover:bg-white/[0.08] ${
            project?.starred
              ? "text-[#d76a3d]"
              : "text-[#b0a498] hover:text-[#b65835] dark:text-[#928a80]"
          }`}
        >
          <Star
            size={14}
            fill={project?.starred ? "currentColor" : "none"}
          />
        </button>
      </div>

      <p className="min-h-[40px] px-4 text-[11px] leading-[1.65] text-[#84796e] dark:text-[#aaa197]">
        {project?.description || "A clean canvas for your next build."}
      </p>

      <div className="mx-4 mt-3 flex items-center justify-between border-t border-[#eee7de] py-3 dark:border-white/[0.07]">
        <span className="flex items-center gap-1.5 font-mono text-[9px] text-[#9b8f82] dark:text-[#9b9288]">
          <Clock3 size={11} />
          Updated {formatUpdatedAt(project?.updatedAt || project?.createdAt)}
        </span>
        {confirmDelete ? (
          <span className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded px-1.5 py-1 text-[10px] text-[#8f8378] hover:bg-[#f1ece4] dark:text-[#b2a99e] dark:hover:bg-white/[0.07]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={loadingDelete}
              className="rounded bg-[#f9e9e2] px-1.5 py-1 text-[10px] font-medium text-[#a6482e] hover:bg-[#f4d7ca] disabled:opacity-50 dark:bg-[#8d3f2a]/20 dark:text-[#f1a18a]"
            >
              {loadingDelete ? "Deleting..." : "Confirm"}
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label={`Delete ${project?.name || "project"}`}
            className="grid h-6 w-6 place-items-center rounded text-[#b3a89d] opacity-100 transition hover:bg-[#f9e9e2] hover:text-[#a6482e] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 dark:text-[#928980] dark:hover:bg-[#8d3f2a]/20 dark:hover:text-[#f1a18a]"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      <Link
        to={`/project/${project?._id}`}
        className="flex items-center justify-between border-t border-[#eee7de] bg-[#f8f4ed] px-4 py-2.5 text-[10px] font-medium text-[#8a5a43] transition group-hover:bg-[#f4eadf] dark:border-white/[0.07] dark:bg-white/[0.015] dark:text-[#d79a7b] dark:group-hover:bg-white/[0.045]"
      >
        Open in editor
        <ArrowUpRight size={12} />
      </Link>
    </article>
  );
};

export default ProjectCard;
