import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Code2,
  Command,
  FileCode2,
  Folder,
  FolderPlus,
  Loader2,
  Menu,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import SideBar from "../components/SideBar";
import { getProjects, getStarredProjects } from "../features/api/project";
import { setProjects } from "../redux/projectSlice";
import { setUserData } from "../redux/userSlice";
import ProjectCard from "../components/ProjectCard";
import CreateProjectModal from "../components/CreateProjectModal";

const EMPTY_PROJECTS = [];

const Dashboard = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [activeSession, setActiveSession] = useState("projects");
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const projectState = useSelector((state) => state.project);
  const projects = Array.isArray(projectState?.projects)
    ? projectState.projects
    : EMPTY_PROJECTS;
  const firstName = userData?.name?.trim().split(/\s+/)[0] || "there";
  const credits = Number(userData?.credits) || 0;

  useEffect(() => {
    const controller = new AbortController();
    const readList = activeSession === "projects" ? getProjects : getStarredProjects;
    readList(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) dispatch(setProjects(data));
      })
      .catch(error => {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) {
          dispatch(setUserData(null));
          return;
        }
        setProjectsError(error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
          ? "The project service took too long to respond. Try again."
          : "Couldn't load your projects. Check your connection and try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingProjects(false);
      });
    return () => controller.abort();
  }, [activeSession, attempt, dispatch, userData?._id]);

  useEffect(() => {
    const handleSearchShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  const visibleProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter((project) =>
      `${project?.name || ""} ${project?.description || ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [projects, searchQuery]);

  const handleSessionChange = (session) => {
    if (session !== activeSession) {
      setLoadingProjects(true);
      setProjectsError("");
    }
    setActiveSession(session);
    setSearchQuery("");
    setMobileSidebarOpen(false);
  };

  const handleRetry = () => {
    setLoadingProjects(true);
    setProjectsError("");
    setAttempt(current => current + 1);
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#f4efe9] text-[#29221e]">
      <Navbar />
      <div className="flex min-h-0 flex-1">
        <div className="hidden lg:block">
          <SideBar
            activeSession={activeSession}
            setActiveSession={handleSessionChange}
          />
        </div>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute inset-0 cursor-default bg-[#211b17]/35 backdrop-blur-[2px]"
              aria-label="Close workspace navigation"
            />
            <div className="absolute inset-y-0 left-0 flex w-[min(290px,84vw)] flex-col bg-[#f7f3ed] shadow-2xl">
              <div className="flex h-[62px] items-center justify-between border-b border-[#e7dfd4] px-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#82766b]">
                  Workspace
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close menu"
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#81766b] hover:bg-[#eee7de]"
                >
                  <X size={16} />
                </button>
              </div>
              <SideBar
                activeSession={activeSession}
                setActiveSession={handleSessionChange}
              />
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgba(120,100,80,0.28)_transparent]">
          <div className="mx-auto max-w-[1580px] px-4 pb-10 pt-5 sm:px-7 sm:pt-7 xl:px-10">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="mb-5 inline-flex items-center gap-2 rounded-lg border border-[#e3dace] bg-[#fbf9f5] px-3 py-2 text-[12px] font-medium text-[#61564c] shadow-sm lg:hidden"
            >
              <Menu size={14} />
              Workspace menu
            </button>

            <div className="mb-7 flex flex-col gap-5 border-b border-[#e5dcd1] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.17em] text-[#a06a4e]">
                  <Code2 size={12} />
                  Workspace <span className="text-[#c2b5a7]">/</span>{" "}
                  {activeSession}
                </p>
                <h1 className="font-serif text-[36px] leading-[1.05] tracking-[-0.045em] text-[#2c241e] sm:text-[42px]">
                  Welcome back, {firstName}.
                </h1>
                <p className="mt-2 text-[13px] leading-5 text-[#81766b]">
                  Your workspace is ready. Pick up where you left off.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal(true)}
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#e65a28] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_3px_8px_-4px_rgba(187,76,37,0.65)] transition hover:bg-[#d84d1c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e65a28]"
              >
                <Plus size={15} />
                New project
              </button>
            </div>

            <div className="mb-8 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-[#e5dcd1] bg-[#fbf9f5] px-4 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#efe6db] text-[#926749]">
                  <Folder size={16} />
                </span>
                <div>
                  <p className="font-mono text-[18px] leading-tight text-[#312920]">
                    {projects.length.toString().padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#928579]">
                    {activeSession === "starred" ? "Starred repositories" : "Repositories"}
                  </p>
                </div>
                <span className="ml-auto font-mono text-[10px] text-[#a99d90]">
                  {activeSession === "starred" ? "pinned" : "in workspace"}
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-[#e5dcd1] bg-[#fbf9f5] px-4 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f5e4d9] text-[#d66a42]">
                  <Sparkles size={16} />
                </span>
                <div>
                  <p className="font-mono text-[18px] leading-tight text-[#312920]">
                    {credits.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#928579]">
                    AI credits available
                  </p>
                </div>
                <span className="ml-auto hidden font-mono text-[10px] text-[#a99d90] sm:inline">
                  for your next build
                </span>
              </div>
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
              <section className="min-w-0">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-serif text-[26px] tracking-[-0.025em] text-[#332a23]">
                      {activeSession === "starred"
                        ? "Starred repositories"
                        : "Your projects"}
                    </h2>
                    <p className="mt-1 text-[11px] text-[#918579]">
                      Open a workspace to jump back into the editor.
                    </p>
                  </div>
                  <div className="relative w-full sm:max-w-[235px]">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a1978b]"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Find a project..."
                      aria-label="Search projects"
                      className="h-9 w-full rounded-lg border border-[#e4dbd0] bg-[#fbf9f5] pl-9 pr-10 text-[11px] text-[#443a31] outline-none transition placeholder:text-[#a89d91] focus:border-[#d98764] focus:ring-2 focus:ring-[#e65a28]/10"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#e5dcd1] px-1 py-0.5 font-mono text-[9px] text-[#9c9083]">
                      <Command size={9} className="inline" /> K
                    </span>
                  </div>
                </div>

                <div className="mb-4 flex items-center gap-1 border-b border-[#e5dcd1]">
                  <button
                    type="button"
                    onClick={() => handleSessionChange("projects")}
                    aria-pressed={activeSession === "projects"}
                    className={`relative px-3 py-2 text-[11px] font-medium transition ${
                      activeSession === "projects"
                        ? "text-[#3b3028]"
                        : "text-[#968a7e] hover:text-[#5d5044]"
                    }`}
                  >
                    All projects
                    {activeSession === "projects" && (
                      <span className="absolute inset-x-2 bottom-[-1px] h-[2px] rounded bg-[#e65a28]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSessionChange("starred")}
                    aria-pressed={activeSession === "starred"}
                    className={`relative flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium transition ${
                      activeSession === "starred"
                        ? "text-[#3b3028]"
                        : "text-[#968a7e] hover:text-[#5d5044]"
                    }`}
                  >
                    <Star size={11} />
                    Starred
                    {activeSession === "starred" && (
                      <span className="absolute inset-x-2 bottom-[-1px] h-[2px] rounded bg-[#e65a28]" />
                    )}
                  </button>
                  <span className="ml-auto pb-2 font-mono text-[10px] text-[#a3988c]">
                    {visibleProjects.length} {visibleProjects.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {loadingProjects ? (
                  <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-[#e5dcd1] bg-[#fbf9f5]">
                    <Loader2
                      size={22}
                      className="animate-spin text-[#d16a44]"
                      aria-label="Loading projects"
                    />
                  </div>
                ) : projectsError ? (
                  <div
                    role="alert"
                    className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-[#e7c8b9] bg-[#fff7f1] px-5 py-10 text-center"
                  >
                    <p className="max-w-sm text-[12px] leading-5 text-[#9a5138]">
                      {projectsError}
                    </p>
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-4 rounded-lg border border-[#e5c4b4] bg-[#fffdf9] px-3 py-2 text-[11px] font-medium text-[#9a5138] transition hover:bg-[#f9e9df]"
                    >
                      Try again
                    </button>
                  </div>
                ) : visibleProjects.length === 0 ? (
                  <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d9cdbf] bg-[#fbf9f5]/70 px-5 py-12 text-center">
                    <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-[#e7ddd1] bg-[#f5eee5] text-[#b47c5b]">
                      {searchQuery ? <Search size={20} /> : <FolderPlus size={21} />}
                    </span>
                    <h3 className="font-serif text-[21px] text-[#40352c]">
                      {searchQuery
                        ? "No matching projects"
                        : activeSession === "starred"
                          ? "Nothing pinned yet"
                          : "A clean workspace"}
                    </h3>
                    <p className="mt-2 max-w-[300px] text-[11px] leading-5 text-[#93877b]">
                      {searchQuery
                        ? "Try another name or description."
                        : activeSession === "starred"
                          ? "Star a repository and it will be waiting here next time."
                          : "Create your first project and start building in your IDE."}
                    </p>
                    {!searchQuery && activeSession === "projects" && (
                      <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#e65a28] px-3.5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#d84d1c]"
                      >
                        <Plus size={13} />
                        Create a project
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {visibleProjects.map((project) => (
                      <ProjectCard
                        key={project._id}
                        project={project}
                        activeSession={activeSession}
                      />
                    ))}
                    {activeSession === "projects" && !searchQuery && (
                      <button
                        type="button"
                        onClick={() => setOpenModal(true)}
                        className="group flex min-h-[175px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d9cdbf] bg-[#fbf9f5]/45 px-4 py-6 text-center transition hover:border-[#df997a] hover:bg-[#fbf5ef]"
                      >
                        <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#e7ddd1] bg-[#f5eee5] text-[#c46a45] transition group-hover:border-[#e6b39a] group-hover:bg-[#f8e5d9]">
                          <Plus size={17} />
                        </span>
                        <span className="mt-3 font-mono text-[11px] text-[#66594d]">
                          New repository
                        </span>
                        <span className="mt-1 text-[10px] text-[#9a8d7f]">
                          Start with a blank workspace
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </section>

              <aside className="hidden xl:block">
                <div className="overflow-hidden rounded-xl border border-[#e2d8cc] bg-[#fbf9f5]">
                  <div className="flex items-center justify-between border-b border-[#e9e1d7] px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Code2 size={13} className="text-[#ce6942]" />
                      <span className="text-[11px] font-semibold text-[#51463c]">
                        Quick start
                      </span>
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#a19589]">
                      workspace
                    </span>
                  </div>
                  <div className="bg-[#f7f3ed] px-3.5 py-3 font-mono text-[10px] leading-[1.8] text-[#493e34]">
                    <div className="mb-2 flex items-center gap-1.5 text-[#81766b]">
                      <Folder size={11} className="text-[#d99a70]" />
                      <span>new-project</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[#9a8d7f]">1</span>
                      <span>
                        <span className="text-[#755a9b]">import</span>{" "}
                        <span className="text-[#8b6733]">{"{ idea }"}</span>
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[#9a8d7f]">2</span>
                      <span className="text-[#557344]">from &quot;your imagination&quot;</span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <span className="text-[#9a8d7f]">3</span>
                      <span>
                        <span className="text-[#755a9b]">await</span>{" "}
                        <span className="text-[#a45632]">makeItReal</span>
                        <span className="text-[#493e34]">(idea)</span>
                      </span>
                    </div>
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-[11px] font-medium text-[#493e34]">
                      Have a fresh idea?
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-[#968a7e]">
                      Start a new workspace and bring it into the editor.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpenModal(true)}
                      className="mt-3 flex w-full items-center justify-between rounded-lg border border-[#e6d9cd] bg-[#f8f3ec] px-3 py-2 text-[10px] font-medium text-[#9c5034] transition hover:border-[#dcad96] hover:bg-[#f5e9dd]"
                    >
                      Create workspace
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 px-1 text-[10px] text-[#a09488]">
                  <FileCode2 size={12} />
                  Your code stays organized by project.
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
      {openModal && (
        <CreateProjectModal onClose={() => setOpenModal(false)} />
      )}
    </div>
  );
};

export default Dashboard;
