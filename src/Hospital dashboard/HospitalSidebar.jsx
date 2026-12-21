import { Link, useNavigate } from "react-router-dom";
import { clearSession, getSessionUser } from "../services/api";
import {
  FaHouse,
  FaUserDoctor,
  FaUsers,
  FaListCheck,
  FaBuilding,
  FaRightFromBracket
} from "react-icons/fa6";

const HospitalSidebar = () => {
  const navigate = useNavigate();
  const user = getSessionUser();
  return (
    <aside className="w-64 min-h-screen bg-[#102B46] text-white p-5">

      <h1 className="text-2xl font-bold mb-10">
        Queue<span className="text-teal-400">Less</span>
      </h1>

      <p className="text-xs text-slate-400 mb-4">HOSPITAL MENU</p>

      <div className="space-y-2">

        <Link
          to="/hospital-dashboard"
          className="flex items-center gap-3 p-3 rounded-lg bg-teal-600 text-white"
        >
          <FaHouse />
          <span className="text-sm">Dashboard</span>
        </Link>

        <Link
          to="/doctor-management"
          className="flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-700"
        >
          <FaUserDoctor />
          <span className="text-sm">Doctor Management</span>
        </Link>

        {user?.role !== "doctor" && <Link
          to="/patient-management"
          className="flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-700"
        >
          <FaUsers />
          <span className="text-sm">Patient Management</span>
        </Link>}

        <Link
          to="/queue-management"
          className="flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-700"
        >
          <FaListCheck />
          <span className="text-sm">Queue Management</span>
        </Link>

        

        {user?.role !== "doctor" && <Link
          to="/department"
          className="flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-700"
        >
          <FaBuilding />
          <span className="text-sm">Departments</span>
        </Link>}

       

      </div>
      <button onClick={() => { clearSession(); navigate("/login"); }} className="mt-10 flex w-full items-center gap-3 rounded-lg p-3 text-left text-slate-300 hover:bg-slate-700">
        <FaRightFromBracket />
        <span className="text-sm">Logout</span>
      </button>
    </aside>
  );
};

export default HospitalSidebar;