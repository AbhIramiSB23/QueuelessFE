
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUserPlus,
  FaUser,
  FaPhone,
  FaHospital,
  FaUserDoctor,
  FaArrowLeft,
} from "react-icons/fa6";

import {
  api,
  getSessionUser,
  rememberAppointment,
} from "../services/api";

function getLocalDate() {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function RegisterWalkin() {
  const navigate = useNavigate();
  const user = getSessionUser();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    patientName: "",
    patientPhone: "",
    departmentId: "",
    doctorId: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user?.hospitalId) return;

    let active = true;

    api(
      `/catalog/departments?hospitalId=${encodeURIComponent(
        user.hospitalId
      )}`
    )
      .then(({ departments: data }) => {
        if (active) setDepartments(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [user?.hospitalId]);

  useEffect(() => {
    if (!form.departmentId || !user?.hospitalId) {
      setDoctors([]);
      return;
    }

    let active = true;

    api(
      `/catalog/doctors?hospitalId=${encodeURIComponent(
        user.hospitalId
      )}&departmentId=${encodeURIComponent(form.departmentId)}`
    )
      .then(({ doctors: data }) => {
        if (active) setDoctors(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [form.departmentId, user?.hospitalId]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!user?.hospitalId) {
      setError("Your account is not linked to a hospital.");
      return;
    }

    setBusy(true);

    try {
      const { appointment } = await api("/appointments/walk-in", {
        method: "POST",
        body: JSON.stringify({
          patientName: form.patientName.trim(),
          patientPhone: form.patientPhone.trim(),
          departmentId: form.departmentId,
          doctorId: form.doctorId || undefined,
          notes: form.notes.trim(),
          date: getLocalDate(),
        }),
      });

      rememberAppointment(appointment._id);

      navigate("/book-token", {
        state: { appointmentId: appointment._id },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 bg-white p-4 outline-teal-500";

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/queue-management"
          className="mb-6 flex items-center gap-2 font-semibold text-teal-700"
        >
          <FaArrowLeft /> Back to Queue
        </Link>

        <p className="font-semibold text-teal-600">
          RECEPTIONIST PORTAL
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
          Register Walk-in Patient
        </h1>

        <p className="mb-8 mt-2 text-slate-500">
          Register a patient and issue a token.
        </p>

        <form
          onSubmit={submit}
          className="rounded-2xl bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-7 flex items-center gap-4">
            <div className="rounded-xl bg-teal-50 p-4 text-2xl text-teal-600">
              <FaUserPlus />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#102B46]">
                Patient Information
              </h2>
              <p className="text-sm text-slate-500">
                Enter patient details below.
              </p>
            </div>
          </div>

          {error && (
            <p className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <label className="font-semibold text-slate-700">
              Patient Name
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                <FaUser className="text-slate-400" />
                <input
                  required
                  maxLength={100}
                  value={form.patientName}
                  onChange={(event) =>
                    setForm({ ...form, patientName: event.target.value })
                  }
                  className="w-full p-4 outline-none"
                  placeholder="Enter patient name"
                />
              </div>
            </label>

            <label className="font-semibold text-slate-700">
              Phone Number
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                <FaPhone className="text-slate-400" />
                <input
                  type="tel"
                  value={form.patientPhone}
                  onChange={(event) =>
                    setForm({ ...form, patientPhone: event.target.value })
                  }
                  className="w-full p-4 outline-none"
                  placeholder="Phone number"
                />
              </div>
            </label>

            <label className="font-semibold text-slate-700">
              Department
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                <FaHospital className="text-slate-400" />
                <select
                  required
                  value={form.departmentId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      departmentId: event.target.value,
                      doctorId: "",
                    })
                  }
                  className="w-full bg-white p-4 outline-none"
                >
                  <option value="">Select department</option>

                  {departments.map((department) => (
                    <option key={department._id} value={department._id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="font-semibold text-slate-700">
              Doctor (optional)
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                <FaUserDoctor className="text-slate-400" />
                <select
                  value={form.doctorId}
                  onChange={(event) =>
                    setForm({ ...form, doctorId: event.target.value })
                  }
                  className="w-full bg-white p-4 outline-none"
                >
                  <option value="">Any available doctor</option>

                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="font-semibold text-slate-700 md:col-span-2">
              Symptoms / Notes
              <textarea
                rows="4"
                maxLength={1000}
                value={form.notes}
                onChange={(event) =>
                  setForm({ ...form, notes: event.target.value })
                }
                className={`${fieldClass} mt-2 font-normal`}
                placeholder="Optional visit notes"
              />
            </label>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/queue-management"
              className="flex-1 rounded-xl bg-slate-100 p-4 text-center font-semibold text-slate-700"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={busy || departments.length === 0}
              className="flex-1 rounded-xl bg-teal-600 p-4 font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Registering..." : "Register and Issue Token"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
