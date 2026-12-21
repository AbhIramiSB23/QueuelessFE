
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import {
  FaClock,
  FaTicket,
  FaUsers,
  FaUserDoctor,
} from "react-icons/fa6";

import Footer from "../Components/Footer";
import Header from "../Components/Header";
import { api, getRememberedAppointment } from "../services/api";

export default function QueueTracking() {
  const [searchParams] = useSearchParams();

  const appointmentId =
    searchParams.get("appointmentId") || getRememberedAppointment();

  const [queue, setQueue] = useState(null);
  const [error, setError] = useState("");

  const refreshQueue = useCallback(async () => {
    if (!appointmentId) return;

    try {
      const result = await api(
        `/appointments/${appointmentId}/queue`
      );

      setQueue(result);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [appointmentId]);

  useEffect(() => {
    refreshQueue();

    if (!appointmentId) return;

    const timer = window.setInterval(refreshQueue, 30000);

    return () => window.clearInterval(timer);
  }, [refreshQueue, appointmentId]);

  const appointment = queue?.appointment;
  const status = appointment?.status;

  const stage =
    status === "completed"
      ? 3
      : status === "consulting"
        ? 2
        : 1;

  return (
    <>
      <Header />

      <main className="min-h-screen bg-slate-100 p-6 md:p-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="font-semibold text-teal-600">
              LIVE QUEUE OVERVIEW
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
              Queue Tracking
            </h1>
            <p className="mt-2 text-slate-500">
              Queue position refreshes every 30 seconds.
            </p>
          </div>

          {error && (
            <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}

          {!appointmentId && (
            <section className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-slate-600">
                Book a token to track your queue.
              </p>
              <Link
                to="/booking"
                className="mt-4 inline-block rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white"
              >
                Book Appointment
              </Link>
            </section>
          )}

          {appointmentId && !appointment && !error && (
            <p className="rounded-xl bg-white p-8 text-center text-slate-500">
              Loading queue details...
            </p>
          )}

          {appointment && (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <section className="rounded-3xl bg-[#102B46] p-8 text-white">
                  <p className="text-teal-300">YOUR TOKEN</p>

                  <h2 className="mt-3 text-6xl font-bold">
                    {appointment.token}
                  </h2>

                  <p className="mt-3 text-slate-300">
                    {appointment.departmentId?.name || "Department"}{" "}
                    Department · {appointment.hospitalId?.name || "Hospital"}
                  </p>

                  <div className="mt-9 grid grid-cols-2 gap-5">
                    <div>
                      <p className="text-sm text-slate-400">Queue Status</p>
                      <h3 className="mt-1 text-2xl font-bold capitalize">
                        {status}
                      </h3>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">People Ahead</p>
                      <h3 className="mt-1 text-2xl font-bold">
                        {queue.peopleAhead ?? 0}
                      </h3>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col justify-center rounded-3xl bg-white p-8 shadow-sm">
                  <FaClock className="mb-4 text-4xl text-teal-600" />
                  <p className="text-slate-500">
                    Estimated Waiting Time
                  </p>

                  <h2 className="mt-3 text-5xl font-bold text-[#102B46]">
                    {queue.estimatedWaitMinutes ?? 0} min
                  </h2>

                  <p className="mt-4 font-semibold capitalize text-teal-600">
                    {status}
                  </p>
                </section>
              </div>

              <section className="mt-7 rounded-2xl bg-white p-7 shadow-sm">
                <h2 className="mb-7 text-xl font-bold text-[#102B46]">
                  Queue Progress
                </h2>

                <div className="relative flex items-center justify-between">
                  <div className="absolute left-0 top-5 h-1 w-full bg-slate-200" />

                  <div
                    className="absolute left-0 top-5 h-1 bg-teal-500"
                    style={{
                      width: `${((stage - 1) / 2) * 100}%`,
                    }}
                  />

                  {["Booked", "Waiting", "Consultation"].map(
                    (label, index) => {
                      const active = stage > index;

                      return (
                        <div key={label} className="relative text-center">
                          <div
                            className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full ${
                              active
                                ? "bg-teal-500 text-white"
                                : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            {index === 0 ? (
                              <FaCheckCircle />
                            ) : index === 1 ? (
                              <FaUsers />
                            ) : (
                              <FaUserDoctor />
                            )}
                          </div>

                          <p className="mt-3 text-sm font-semibold">
                            {label}
                          </p>
                        </div>
                      );
                    }
                  )}
                </div>
              </section>

              <div className="mt-7 grid gap-5 sm:grid-cols-3">
                <QueueStat
                  icon={<FaTicket />}
                  label="Total Queue"
                  value={queue.totalWaiting ?? 0}
                />

                <QueueStat
                  icon={<FaUsers />}
                  label="Patients Ahead"
                  value={queue.peopleAhead ?? 0}
                />

                <QueueStat
                  icon={<FaClock />}
                  label="Estimated Wait"
                  value={`${queue.estimatedWaitMinutes ?? 0} min`}
                />
              </div>

              <Link
                to="/patient-dashboard"
                className="mt-7 inline-block font-semibold text-teal-700"
              >
                Back to Dashboard
              </Link>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

function QueueStat({ icon, label, value }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-3 text-2xl text-teal-600">{icon}</div>
      <p className="text-sm text-slate-500">{label}</p>
      <h3 className="mt-2 text-3xl font-bold text-[#102B46]">
        {value}
      </h3>
    </section>
  );
}
