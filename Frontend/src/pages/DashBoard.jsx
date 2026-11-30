import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../components/Navbar";
import SideBar from "../components/SideBar";
import { Folder, Loader2, Menu, Plus, X } from "lucide-react";
import { getProjects, getStarredProjects } from "../features/api/project";
import { setProjects } from "../redux/projectSlice";
import { useEffect } from "react";
import ProjectCard from "../components/ProjectCard";
import CreateProjectModal from "../components/CreateProjectModal";

const DashBoard = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [activeSession, setActiveSession] = useState("projects");
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState("");
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const { projects } = useSelector((state) => state.project);

  const fetchAllProjects = async () => {
    setLoadingProjects(true);
    setProjectsError("");
    try {
      const data = await getProjects();
      dispatch(setProjects(data));
    } catch (error) {
      console.error("Failed to load projects:", error);
      setProjectsError("Couldn't load your projects. Please try again.");
    } finally {
      setLoadingProjects(false);
    }
  };
  const fetchStarredProjects = async () => {
    setLoadingProjects(true);
    setProjectsError("");
    try {
      const data = await getStarredProjects();
      dispatch(setProjects(data));
    } catch (error) {
      console.error("Failed to load starred projects:", error);
      setProjectsError("Couldn't load your starred projects. Please try again.");
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    if (!userData) return;

    if (activeSession == "projects") {
      fetchAllProjects();
    } else {
      fetchStarredProjects();
    }
  }, [activeSession, userData]);

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-slate-50 transition-colors duration-300 dark:bg-[#07070c]">
      <div className="pointer-events-none absolute -top-40 left-1/3 hidden h-[700px] w-[700px] rounded-full bg-white/[0.04] blur-[140px] dark:block " />
      <div
        className="pointer-events-none absolute right-0 top-1/3 hidden 
        h-[500px] w-[500px] rounded-full bg-white/[0.03] blur-[130px] dark:block    "
      />

      <div className="relative flex min-h-0 flex-1 flex-col">
        <Navbar />
        <div className="flex min-h-0 flex-1">
          <div className="hidden md:block">
            <SideBar
              activeSession={activeSession}
              setActiveSession={setActiveSession}
            />
          </div>
          {mobileSidebarOpen && (
            <div className="fixed inset-0 z-40 md:hidden">
              <div
                onClick={() => setMobileSidebarOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              <div className="absolute left-0 top-0 h-full w-72 max-w-[80vw] bg-slate-50 shadow-2xl dark:bg-[#0a0a10]">
                <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200/70 dark:border-white/[0.07]">
                  <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                    Menu
                  </span>
                  <button
                    onClick={() => setMobileSidebarOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
                    aria-label="Close menu"
                  >
                    <X size={18} />
                  </button>
                </div>
                <SideBar
                  activeSession={activeSession}
                  setActiveSession={setActiveSession}
                />
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 [scrollbar-width:thin] [scrollbar-color:rgba(100,116,139,0.35)_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-clip-padding hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 dark:[&::-webkit-scrollbar-thumb]:bg-white/10 dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/20">
            <div
              onClick={() => setMobileSidebarOpen(true)}
              className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-600 shadow-sm dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 md:hidden"
            >
              <Menu size={14} />
              Menu
            </div>

            <div className="mb-6 sm:mb-8 flex flex-col sm:items-start sm:justify-between sm:flex-row gap-3 sm:gap-4 ">
              <div>
                <h1 className="flex items-center gap-2 text-[26px] font-bold text-slate-900 dark:text-white  ">
                  Welcome Back,{" "}
                  {userData?.name?.trim().split(/\s+/)[0] || "User"}
                  <span>👋</span>
                </h1>

                <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400  ">
                  Ready to build Something Amazing Today ?
                </p>
              </div>
              <button
                onClick={() => setOpenModal(true)}
                className="flex cursor-pointer shrink-0 items-center sm:text-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90 dark:bg-white dark:text-slate-900"
              >
                <Plus size={16} />
                New Project
              </button>
            </div>

            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white  ">
                {activeSession == "starred"
                  ? "Starred Projects"
                  : "Recent Projects"}
              </h2>
            </div>

            {loadingProjects ? (
              <div className="flex min-h-[300px] items-center justify-center  ">
                <Loader2
                  size={28}
                  className="animate-spin text-slate-400 dark:text-slate-500 "
                />
              </div>
            ) : projectsError ? (
              <div
                role="alert"
                className="mb-8 flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-5 py-10 text-center dark:border-red-400/20 dark:bg-red-400/[0.04]"
              >
                <p className="text-[13px] text-red-700 dark:text-red-300">
                  {projectsError}
                </p>
                <button
                  type="button"
                  onClick={
                    activeSession === "projects"
                      ? fetchAllProjects
                      : fetchStarredProjects
                  }
                  className="mt-4 rounded-lg border border-red-200 bg-white px-3 py-2 text-[12px] font-medium text-red-700 transition hover:bg-red-100 dark:border-red-400/20 dark:bg-white/[0.04] dark:text-red-300 dark:hover:bg-red-400/10"
                >
                  Try again
                </button>
              </div>
            ) : projects.length == 0 ? (
              <div className="mb-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/40 py-16 text-center dark:border-white/[0.1] dark:bg-white/[0.01]">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/5 dark:bg-white/10">
                  <Folder
                    size={24}
                    className="text-slate-500 dark:text-white"
                  />
                </div>

                <h3 className=" mb-1.5 text-[16px] font-semibold text-slate-900 dark:text-white  ">
                  {" "}
                  {activeSession == "starred"
                    ? "No Starred projects"
                    : "No Projects Yet"}
                </h3>
                <p className=" mb-5 max-w-xs text-[13px] text-slate-500 dark:text-slate-500 ">
                  {" "}
                  {activeSession == "starred"
                    ? "Star a project to see here"
                    : "Create your first project and Start Buildimg Something amazing !"}
                </p>
              </div>
            ) : (
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ">
                {projects.map((p, i) => (
                  <ProjectCard project={p} activeSession={activeSession} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {openModal && (
        <CreateProjectModal
          open={openModal}
          onClose={() => setOpenModal(false)}
        />
      )}
    </div>
  );
};

export default DashBoard;
