
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaCalendarCheck,
  FaClock,
  FaTicket,
  FaHospital,
  FaArrowRight,
  FaRightFromBracket,
  FaHouse,
} from "react-icons/fa6";

import {
  api,
  clearSession,
  getSessionUser,
  rememberAppointment,
} from "../services/api";

export default function PatientDashboard() {
  const navigate = useNavigate();
  const user = getSessionUser();

  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api("/appointments/mine")
      .then(({ appointments: records }) => {
        if (active) setAppointments(records || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeAppointment = useMemo(
    () =>
      appointments.find((appointment) =>
        ["waiting", "consulting"].includes(appointment.status)
      ),
    [appointments]
  );

  const activeCount = appointments.filter((appointment) =>
    ["waiting", "consulting"].includes(appointment.status)
  ).length;

  // LOGOUT
  const handleLogout = () => {
    clearSession();
    sessionStorage.removeItem("queuelessAppointmentId");
    navigate("/login");
  };

  // TRACK APPOINTMENT
  const trackAppointment = (id) => {
    rememberAppointment(id);
    navigate("/queue-tracking");
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}
      <header className="flex items-center justify-between bg-[#102B46] px-6 py-5 text-white md:px-8">

        <Link to="/" className="text-2xl font-bold">
          Queue<span className="text-teal-400">Less</span>
        </Link>

        <div className="flex items-center gap-3">

          {/* USER NAME */}
          <span className="hidden text-sm text-slate-300 sm:inline">
            Welcome, {user?.name || "Patient"}
          </span>

          {/* HOME BUTTON */}
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg border border-teal-400 px-3 py-2 text-sm font-semibold text-teal-300 transition hover:bg-teal-600 hover:text-white"
          >
            <FaHouse />
            Home
          </Link>

          {/* LOGOUT BUTTON */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-slate-500 px-3 py-2 text-sm transition hover:bg-red-600"
          >
            <FaRightFromBracket />
            Logout
          </button>

        </div>
      </header>

      <main className="p-6 md:p-8">

        {/* PAGE HEADING */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">

          <div>
            <h1 className="text-3xl font-bold text-[#102B46]">
              Patient Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Your appointments and live queue tokens
            </p>
          </div>

          <Link
            to="/booking"
            className="flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700"
          >
            <FaCalendarCheck />
            Book Appointment
          </Link>

        </div>

        {/* ERROR */}
        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        {/* DASHBOARD METRICS */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <Metric
            icon={<FaTicket />}
            label="Total Tokens"
            value={loading ? "..." : appointments.length}
          />

          <Metric
            icon={<FaClock />}
            label="Current Queue"
            value={
              loading
                ? "..."
                : activeAppointment
                ? "Active"
                : "—"
            }
          />

          <Metric
            icon={<FaCalendarCheck />}
            label="Upcoming / Active"
            value={loading ? "..." : activeCount}
          />

          <Metric
            icon={<FaHospital />}
            label="Available Hospitals"
            value="Browse"
            link="/booking"
          />

        </div>

        {/* CURRENT TOKEN */}
        {activeAppointment && (
          <section className="mb-8 rounded-xl bg-[#102B46] p-6 text-white">

            <p className="text-sm text-slate-300">
              CURRENT TOKEN
            </p>

            <div className="mt-2 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

              <div>
                <h2 className="text-4xl font-bold text-teal-400">
                  {activeAppointment.token}
                </h2>

                <p className="mt-2">
                  {activeAppointment.hospitalId?.name || "Hospital"} ·{" "}
                  {activeAppointment.departmentId?.name || "Department"}
                </p>

                <p className="mt-1 text-sm text-slate-300">
                  Date: {activeAppointment.tokenDate}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  trackAppointment(activeAppointment._id)
                }
                className="flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 font-semibold hover:bg-teal-700"
              >
                Track Queue
                <FaArrowRight />
              </button>

            </div>
          </section>
        )}

        {/* APPOINTMENTS TABLE */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center justify-between gap-4">

            <div>
              <h2 className="text-xl font-bold text-[#102B46]">
                Your Appointments
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Bookings loaded from your account.
              </p>
            </div>

            <Link
              to="/booking"
              className="text-sm font-semibold text-teal-700"
            >
              Book new
            </Link>

          </div>

          {loading ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
              Loading appointments...
            </p>
          ) : appointments.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
              No appointments yet. Book a token to see it here.
            </p>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[640px] text-left text-sm">

                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Token</th>
                    <th className="p-3">Hospital</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr
                      key={appointment._id}
                      className="border-b last:border-0"
                    >

                      <td className="p-3 font-bold text-[#102B46]">
                        {appointment.token}
                      </td>

                      <td className="p-3">
                        {appointment.hospitalId?.name || "—"}
                      </td>

                      <td className="p-3">
                        {appointment.departmentId?.name || "—"}
                      </td>

                      <td className="p-3">
                        {appointment.tokenDate}
                      </td>

                      <td className="p-3">
                        <span className="rounded-full bg-slate-100 px-3 py-1 capitalize">
                          {appointment.status}
                        </span>
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() =>
                            trackAppointment(appointment._id)
                          }
                          className="font-semibold text-teal-700"
                        >
                          Track
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#102B46] py-5 text-center text-sm text-slate-300">
        © 2026 QueueLess. Less Waiting. Better Care.
      </footer>

    </div>
  );
}

// METRIC COMPONENT
function Metric({ icon, label, value, link }) {
  const content = (
    <>
      <div className="mb-4 text-2xl text-teal-600">
        {icon}
      </div>

      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-3xl font-bold text-[#102B46]">
        {value}
      </p>
    </>
  );

  return link ? (
    <Link
      to={link}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {content}
    </Link>
  ) : (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {content}
    </section>
  );
}
