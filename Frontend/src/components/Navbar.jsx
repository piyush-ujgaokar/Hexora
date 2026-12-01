import { useEffect, useState } from "react";
import { Braces, ChevronDown, LogOut, Moon, Sun } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/api/logout";
import { setUserData } from "../redux/userSlice";

const Navbar = () => {
  const [isDark, setIsDark] = useState(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem("theme") === "dark",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const name = userData?.name || "Guest";
  const initials =
    name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "G";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    window.localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const handleLogout = async () => {
    await logout();
    dispatch(setUserData(null));
  };

  return (
    <header className="relative z-30 flex h-[62px] shrink-0 items-center border-b border-[#e7dfd4] bg-[#fbf9f5] px-4 transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#171614] sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#e65a28] text-white">
            <Braces size={17} strokeWidth={2.2} />
          </span>
          <span className="text-[16px] font-semibold tracking-[-0.06em] text-[#29221e] dark:text-[#f3ede4]">
            hexora<span className="text-[#e65a28]">.</span>
            <span className="ml-1 font-normal text-[#8c8175] dark:text-[#938a80]">
              IDE
            </span>
          </span>
        </div>
        <span className="hidden h-5 w-px bg-[#e7dfd4] dark:bg-white/[0.1] sm:block" />
        <div className="hidden min-w-0 items-center gap-2 font-mono text-[11px] sm:flex">
          <span className="text-[#8f8377] dark:text-[#938a80]">workspace</span>
          <span className="text-[#c0b5a8] dark:text-[#615c55]">/</span>
          <span className="truncate text-[#4c4037] dark:text-[#e3dbd1]">
            projects
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsDark((current) => !current)}
          aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
          title={`Switch to ${isDark ? "light" : "dark"} theme`}
          className="grid h-9 w-9 place-items-center rounded-lg text-[#82766b] transition hover:bg-[#f1ece4] hover:text-[#352c25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e65a28] dark:text-[#b5ada3] dark:hover:bg-white/[0.07] dark:hover:text-white"
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Open account menu"
            className="flex h-9 items-center gap-2 rounded-lg px-1.5 transition hover:bg-[#f1ece4] dark:hover:bg-white/[0.07] sm:pl-2"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ead5c6] text-[11px] font-semibold text-[#74472f] dark:bg-[#544236] dark:text-[#f2d2bd]">
              {initials}
            </span>
            <span className="hidden max-w-28 truncate text-[12px] font-medium text-[#51463e] dark:text-[#ddd5cb] sm:block">
              {name}
            </span>
            <ChevronDown
              size={13}
              className={`text-[#94877a] transition-transform ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-xl border border-[#e7dfd4] bg-[#fffdf9] py-1 shadow-[0_12px_30px_-12px_rgba(39,29,21,0.22)] dark:border-white/[0.1] dark:bg-[#211f1c]">
              <div className="border-b border-[#eee8df] px-3.5 py-3 dark:border-white/[0.07]">
                <p className="truncate text-[13px] font-medium text-[#342c25] dark:text-[#f0e9df]">
                  {name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#918579] dark:text-[#a1988f]">
                  {userData?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[12px] text-[#a54c37] transition hover:bg-[#fbf0e9] dark:text-[#f09a81] dark:hover:bg-white/[0.05]"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
