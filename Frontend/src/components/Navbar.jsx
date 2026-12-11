import { useState } from "react";
import { Braces, ChevronDown, LogOut } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/api/logout";
import { setUserData } from "../redux/userSlice";

const Navbar = () => {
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

  const handleLogout = async () => {
    await logout();
    dispatch(setUserData(null));
  };

  return (
    <header className="relative z-30 flex h-[62px] shrink-0 items-center border-b border-[#e7dfd4] bg-[#fbf9f5] px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#e65a28] text-white">
            <Braces size={17} strokeWidth={2.2} />
          </span>
          <span className="text-[16px] font-semibold tracking-[-0.06em] text-[#29221e]">
            hexora<span className="text-[#e65a28]">.</span>
            <span className="ml-1 font-normal text-[#8c8175]">
              IDE
            </span>
          </span>
        </div>
        <span className="hidden h-5 w-px bg-[#e7dfd4] sm:block" />
        <div className="hidden min-w-0 items-center gap-2 font-mono text-[11px] sm:flex">
          <span className="text-[#8f8377]">workspace</span>
          <span className="text-[#c0b5a8]">/</span>
          <span className="truncate text-[#4c4037]">
            projects
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Open account menu"
            className="flex h-9 items-center gap-2 rounded-lg px-1.5 transition hover:bg-[#f1ece4] sm:pl-2"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ead5c6] text-[11px] font-semibold text-[#74472f]">
              {initials}
            </span>
            <span className="hidden max-w-28 truncate text-[12px] font-medium text-[#51463e] sm:block">
              {name}
            </span>
            <ChevronDown
              size={13}
              className={`text-[#94877a] transition-transform ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-xl border border-[#e7dfd4] bg-[#fffdf9] py-1 shadow-[0_12px_30px_-12px_rgba(39,29,21,0.22)]">
              <div className="border-b border-[#eee8df] px-3.5 py-3">
                <p className="truncate text-[13px] font-medium text-[#342c25]">
                  {name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#918579]">
                  {userData?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[12px] text-[#a54c37] transition hover:bg-[#fbf0e9]"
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
