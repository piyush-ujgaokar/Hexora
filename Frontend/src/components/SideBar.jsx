import { Coins, FolderKanban, Star, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";

const SideBar = ({ activeSession, setActiveSession }) => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const credits = Number(userData?.credits) || 0;
  const navigationItems = [
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "starred", label: "Starred", icon: Star },
  ];

  return (
    <aside className="flex h-full w-[232px] shrink-0 flex-col border-r border-[#e7dfd4] bg-[#f7f3ed] px-3 py-5 transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#1b1a18]">
      <div className="mb-3 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#9a8d7f] dark:text-[#938a80]">
        Workspace
      </div>
      <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
        {navigationItems.map(({ id, label, icon: Icon }) => {
          const isActive = activeSession === id;
          return (
            <motion.button
              key={id}
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => setActiveSession(id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#eee5d9] text-[#372d25] dark:bg-white/[0.08] dark:text-[#f3ede4]"
                  : "text-[#766b60] hover:bg-[#f0ebe3] hover:text-[#352c25] dark:text-[#a9a197] dark:hover:bg-white/[0.05] dark:hover:text-white"
              }`}
            >
              {isActive && (
                <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-r bg-[#e65a28]" />
              )}
              <Icon
                size={15}
                strokeWidth={isActive ? 2 : 1.8}
                className={isActive ? "text-[#d85b30]" : ""}
              />
              {label}
            </motion.button>
          );
        })}
      </nav>

      <div className="my-5 h-px bg-[#e7dfd4] dark:bg-white/[0.08]" />

      <div className="rounded-xl border border-[#e7dfd4] bg-[#fbf9f5] p-3.5 dark:border-white/[0.08] dark:bg-white/[0.025]">
        <div className="flex items-center gap-2 text-[#d66a42]">
          <Coins size={14} />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#81766b] dark:text-[#a39a90]">
            AI credits
          </span>
        </div>
        <p className="mt-2 font-mono text-[21px] leading-none text-[#312920] dark:text-[#f1e9de]">
          {credits.toLocaleString()}
        </p>
        <p className="mt-1 text-[11px] text-[#93877b] dark:text-[#a1988f]">
          available to build
        </p>
        <button
          type="button"
          onClick={() => navigate("/plan")}
          className="mt-3 flex w-full items-center justify-between border-t border-[#eee7de] pt-3 text-[11px] font-medium text-[#bd5b36] transition hover:text-[#8d3c24] dark:border-white/[0.08] dark:text-[#f09a72] dark:hover:text-[#ffc0a5]"
        >
          View plans
          <Zap size={12} />
        </button>
      </div>

      <div className="mt-auto flex items-center gap-2 border-t border-[#e7dfd4] px-2 pt-4 dark:border-white/[0.08]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#81936d]" />
        <span className="font-mono text-[10px] text-[#8d8276] dark:text-[#a39a90]">
          Hexora workspace
        </span>
      </div>
    </aside>
  );
};

export default SideBar;
