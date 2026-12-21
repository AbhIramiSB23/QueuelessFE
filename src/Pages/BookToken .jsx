
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaTicket,
  FaHospital,
  FaClock,
  FaUserDoctor,
} from "react-icons/fa6";
import { FaRegCheckCircle } from "react-icons/fa";
import {
  api,
  getRememberedAppointment,
  rememberAppointment,
} from "../services/api";

export default function BookToken() {
  const location = useLocation();

  const appointmentId =
    location.state?.appointmentId || getRememberedAppointment();

  const [queue, setQueue] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!appointmentId) return;

    let active = true;

    rememberAppointment(appointmentId);

    api(`/appointments/${appointmentId}/queue`)
      .then((result) => {
        if (active) setQueue(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [appointmentId]);

  if (!appointmentId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <section className="max-w-lg rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-[#102B46]">
            No token selected
          </h1>
          <p className="my-4 text-slate-600">
            Book an appointment to receive your queue token.
          </p>
          <Link
            to="/booking"
            className="inline-block rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white"
          >
            Book Appointment
          </Link>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="p-8 text-center text-red-700">
        {error}
        <p className="mt-4">
          <Link
            to="/patient-dashboard"
            className="text-teal-700 underline"
          >
            Return to Dashboard
          </Link>
        </p>
      </main>
    );
  }

  if (!queue) {
    return (
      <main className="p-8 text-center text-slate-600">
        Loading token details...
      </main>
    );
  }

  const appointment = queue.appointment;

  if (!appointment) {
    return (
      <main className="p-8 text-center">
        Appointment details not found.
        <Link to="/patient-dashboard" className="ml-2 text-teal-700 underline">
          Dashboard
        </Link>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 md:p-10">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-lg">
        <div className="bg-teal-600 p-8 text-center text-white">
          <FaRegCheckCircle className="mx-auto mb-4 text-5xl" />
          <h1 className="text-3xl font-bold">Token Confirmed!</h1>
          <p className="mt-2 text-teal-100">
            Your appointment has been added to the queue.
          </p>
        </div>

        <div className="p-8 md:p-12">
          <div className="border-b border-dashed border-slate-300 pb-8 text-center">
            <p className="font-semibold text-slate-500">
              YOUR TOKEN NUMBER
            </p>

            <h2 className="mt-3 text-7xl font-bold text-[#102B46]">
              {appointment.token}
            </h2>

            <span className="mt-4 inline-block rounded-full bg-green-100 px-5 py-2 text-sm font-semibold capitalize text-green-700">
              {appointment.status}
            </span>
          </div>

          <div className="mt-8 grid gap-7 sm:grid-cols-2">
            <TokenDetail
              icon={<FaUserDoctor />}
              label="Doctor"
              value={appointment.doctorId?.name || "Any available doctor"}
            />

            <TokenDetail
              icon={<FaHospital />}
              label="Hospital / Department"
              value={`${appointment.hospitalId?.name || "Hospital"} / ${
                appointment.departmentId?.name || "Department"
              }`}
            />

            <TokenDetail
              icon={<FaClock />}
              label="Estimated Wait"
              value={`${queue.estimatedWaitMinutes ?? 0} minutes`}
            />

            <TokenDetail
              icon={<FaTicket />}
              label="People Ahead"
              value={String(queue.peopleAhead ?? 0).padStart(2, "0")}
            />
          </div>

          <p className="mt-8 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Appointment date: {appointment.tokenDate}
          </p>

          <Link
            to="/queue-tracking"
            className="mt-7 block rounded-xl bg-[#102B46] p-4 text-center font-semibold text-white"
          >
            Track My Queue
          </Link>

          <Link
            to="/patient-dashboard"
            className="mt-4 block text-center font-semibold text-teal-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

function TokenDetail({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4">
      <div className="rounded-xl bg-teal-50 p-4 text-2xl text-teal-600">
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <h3 className="font-bold text-[#102B46]">{value}</h3>
      </div>
    </div>
  );
}
