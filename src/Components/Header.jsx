
import { Link, useNavigate } from "react-router-dom";
import {
  FaHospital,
  FaRightFromBracket,
} from "react-icons/fa6";

import {
  clearSession,
  dashboardForRole,
  getSessionUser,
} from "../services/api";

const Header = () => {
  const navigate = useNavigate();
  const user = getSessionUser();

  const logout = () => {
    clearSession();
    navigate("/");
    window.location.reload();
  };

  return (
    <header className="w-full bg-[#102B46] text-white shadow-lg">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3">

          <div className="rounded-xl bg-teal-500 p-3">
            <FaHospital className="text-2xl text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-wide">
              Queue<span className="text-teal-400">Less</span>
            </h1>

            <p className="text-xs text-slate-300">
              Smart Hospital Queue System
            </p>
          </div>

        </Link>

        {/* NAVIGATION */}
        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">

          <Link to="/" className="transition hover:text-teal-400">
            Home
          </Link>

          <Link
            to="/booking"
            className="transition hover:text-teal-400"
          >
            Book Appointment
          </Link>

          <Link
            to="/queue-tracking"
            className="transition hover:text-teal-400"
          >
            Track Queue
          </Link>

          <Link
            to="/chatbot"
            className="transition hover:text-teal-400"
          >
            AI Assistant
          </Link>

        </nav>

        {/* USER SECTION */}
        <div className="flex items-center gap-3">

          {user ? (
            <>
              {/* USER NAME */}
              <Link
                to={dashboardForRole(user.role)}
                className="text-sm font-semibold text-teal-200 transition hover:text-white"
              >
                Welcome, {user.name}
              </Link>

              {/* LOGOUT */}
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-2 rounded-lg border border-teal-400 px-4 py-2 text-sm text-teal-200 transition hover:bg-teal-500 hover:text-white"
              >
                <FaRightFromBracket />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-lg border border-teal-400 px-5 py-2 text-teal-300 transition hover:bg-teal-500 hover:text-white sm:block"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-teal-500 px-5 py-2 font-semibold transition hover:bg-teal-600"
              >
                Register
              </Link>
            </>
          )}

        </div>

      </div>
    </header>
  );
};

export default Header;
