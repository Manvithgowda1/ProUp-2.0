import { useState, useRef, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, User, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getNavLinks = () => {
    if (!isAuthenticated) {
      return [
        { to: "/", label: "Home" },
        { to: "/events", label: "Events" },
        { to: "/blogs", label: "Blogs" },
        { to: "/contact", label: "Contact" },
      ];
    }
    if (user?.role === "student") {
      return [
        { to: "/events", label: "Events" },
        { to: "/blogs", label: "Career Resources" },
        { to: "/student/achievements", label: "Achievements" },
      ];
    }
    if (user?.role === "organizer") {
      return [
        { to: "/organizer/events/new", label: "Create Event" },
        { to: "/organizer/dashboard", label: "Manage Event" },
        { to: "/organizer/analytics", label: "Analytics" },
      ];
    }
    if (user?.role === "admin") {
      return [
        { to: "/admin/organizers", label: "Approve Organizers" },
        { to: "/admin/events", label: "Approve Events" },
        { to: "/admin/blogs", label: "Upload Blogs" },
        { to: "/blogs", label: "Blogs" },
      ];
    }
    return [
      { to: "/", label: "Home" },
      { to: "/events", label: "Events" },
      { to: "/blogs", label: "Blogs" },
    ];
  };

  const navLinks = getNavLinks();

  const linkClass = ({
    isActive,
  }: {
    isActive: boolean;
  }) =>
    cn(
      "text-sm transition-colors",
      isActive
        ? "text-white underline underline-offset-4"
        : "text-zinc-400 hover:text-white"
    );

  return (
    <nav className="sticky top-0 z-50 bg-black text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left — brand */}
        <Link to="/" className="text-xl font-bold tracking-tight">
          Proup
        </Link>

        {/* Center — desktop nav */}
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={l.to === "/"}>
              {l.label}
            </NavLink>
          ))}
        </div>

        {/* Right — auth actions (desktop) */}
        <div className="hidden items-center gap-4 md:flex">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-md border border-zinc-700 px-4 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-white px-4 py-1.5 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-label="Account profile"
                  title={user?.email}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-200 transition-colors hover:border-white hover:bg-zinc-800 hover:text-white"
                >
                  <User className="h-4 w-4" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-lg border border-zinc-200 bg-white py-2 text-black shadow-lg">
                    <div className="border-b border-zinc-100 px-4 py-2">
                      <p className="truncate text-xs font-medium text-black">{user?.email}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        {user?.role}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-black"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="inline-flex items-center justify-center md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="border-t border-zinc-800 px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={linkClass}
                end={l.to === "/"}
                onClick={() => setMobileOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}

            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="text-sm text-zinc-400 transition-colors hover:text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm text-zinc-400 transition-colors hover:text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                {user?.role === "student" && (
                  <NavLink
                    to="/student/achievements"
                    className={linkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    Achievements
                  </NavLink>
                )}
                {user?.role === "organizer" && (
                  <NavLink
                    to="/organizer/dashboard"
                    className={linkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    Dashboard
                  </NavLink>
                )}
                <div className="flex items-center gap-2 py-1 text-zinc-300">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-left text-sm text-zinc-400 transition-colors hover:text-white"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
