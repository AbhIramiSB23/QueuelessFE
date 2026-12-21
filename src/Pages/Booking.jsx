
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaCalendarCheck,
  FaUserDoctor,
  FaHospital,
  FaArrowRight,
} from "react-icons/fa6";

import { api } from "../services/api";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function Booking() {
  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    hospitalId: "",
    departmentId: "",
    departmentName: "",
    doctorId: "",
    date: getLocalDate(),
    notes: "",
  });

  const [error, setError] = useState("");
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [busy, setBusy] = useState(false);

  // SELECTED HOSPITAL
  const selectedHospital = hospitals.find(
    (hospital) => hospital._id === form.hospitalId
  );

  const consultationFee = Number(
    selectedHospital?.consultationFee ?? 150
  );

  // LOAD HOSPITALS
  useEffect(() => {
    let active = true;

    api("/catalog/hospitals")
      .then(({ hospitals: data }) => {
        if (active) setHospitals(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingHospitals(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // LOAD DEPARTMENTS
  useEffect(() => {
    if (!form.hospitalId) {
      setDepartments([]);
      return;
    }

    let active = true;

    setLoadingDepartments(true);
    setError("");

    api(
      `/catalog/departments?hospitalId=${encodeURIComponent(
        form.hospitalId
      )}`
    )
      .then(({ departments: data }) => {
        if (active) setDepartments(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingDepartments(false);
      });

    return () => {
      active = false;
    };
  }, [form.hospitalId]);

  // LOAD DOCTORS
  useEffect(() => {
    if (!form.hospitalId || !form.departmentId) {
      setDoctors([]);
      return;
    }

    let active = true;

    setLoadingDoctors(true);

    api(
      `/catalog/doctors?hospitalId=${encodeURIComponent(
        form.hospitalId
      )}&departmentId=${encodeURIComponent(form.departmentId)}`
    )
      .then(({ doctors: data }) => {
        if (active) setDoctors(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [form.hospitalId, form.departmentId]);

  // CHANGE HOSPITAL
  const changeHospital = (hospitalId) => {
    setForm((current) => ({
      ...current,
      hospitalId,
      departmentId: "",
      departmentName: "",
      doctorId: "",
    }));

    setDepartments([]);
    setDoctors([]);
    setError("");
  };

  // TYPE OR SELECT DEPARTMENT
  const changeDepartment = (value) => {
    const selectedDepartment = departments.find(
      (department) =>
        department.name.toLowerCase() ===
        value.trim().toLowerCase()
    );

    if (selectedDepartment) {
      setForm((current) => ({
        ...current,
        departmentId: selectedDepartment._id,
        departmentName: "",
        doctorId: "",
      }));
    } else {
      setForm((current) => ({
        ...current,
        departmentId: "",
        departmentName: value,
        doctorId: "",
      }));
    }

    setDoctors([]);
    setError("");
  };

  // SUBMIT APPOINTMENT AND OPEN STRIPE PAYMENT
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.hospitalId || !form.date) {
      setError("Please select hospital and appointment date.");
      return;
    }

    if (
      !form.departmentId &&
      !form.departmentName.trim()
    ) {
      setError("Please select or enter a department.");
      return;
    }

    setBusy(true);

    try {
      const data = await api("/appointments", {
        method: "POST",
        body: JSON.stringify({
          hospitalId: form.hospitalId,
          departmentId: form.departmentId || undefined,
          departmentName: form.departmentName.trim() || undefined,
          doctorId: form.doctorId || undefined,
          date: form.date,
          notes: form.notes,
          appointmentType: "online",
        }),
      });

      if (!data.checkoutUrl) {
        throw new Error(
          "Stripe payment link was not received."
        );
      }

      // REDIRECT TO STRIPE CHECKOUT
      window.location.href = data.checkoutUrl;

    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const fieldClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white p-4 font-normal outline-teal-500";

  // DEPARTMENT INPUT VALUE
  const departmentValue = form.departmentId
    ? departments.find(
        (department) =>
          department._id === form.departmentId
      )?.name || ""
    : form.departmentName;

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">

        {/* HEADING */}
        <div className="mb-8">
          <p className="font-semibold text-teal-600">
            ONLINE APPOINTMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
            Book Your Appointment
          </h1>

          <p className="mt-2 text-slate-500">
            Choose an active hospital, department and optional preferred doctor.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl bg-white p-7 shadow-sm md:col-span-2"
          >
            <h2 className="mb-2 text-xl font-bold text-[#102B46]">
              Appointment Details
            </h2>

            {/* ERROR */}
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* HOSPITAL */}
            <label className="block font-semibold text-slate-700">
              Hospital

              <select
                className={fieldClass}
                value={form.hospitalId}
                onChange={(event) =>
                  changeHospital(event.target.value)
                }
                required
              >
                <option value="">
                  {loadingHospitals
                    ? "Loading hospitals..."
                    : "Select hospital"}
                </option>

                {hospitals.map((hospital) => (
                  <option
                    key={hospital._id}
                    value={hospital._id}
                  >
                    {hospital.name}
                    {hospital.city
                      ? ` - ${hospital.city}`
                      : ""}
                  </option>
                ))}
              </select>
            </label>

            {/* DEPARTMENT */}
            <label className="block font-semibold text-slate-700">
              Department

              <input
                type="text"
                list="department-options"
                className={fieldClass}
                placeholder={
                  loadingDepartments
                    ? "Loading departments..."
                    : "Select or enter department"
                }
                value={departmentValue}
                onChange={(event) =>
                  changeDepartment(event.target.value)
                }
                disabled={
                  !form.hospitalId ||
                  loadingDepartments
                }
                autoComplete="off"
                required
              />

              <datalist id="department-options">
                {departments.map((department) => (
                  <option
                    key={department._id}
                    value={department.name}
                  />
                ))}
              </datalist>

              <p className="mt-2 text-xs font-normal text-slate-500">
                Select an existing department or type a new department name.
              </p>
            </label>

            {/* DOCTOR */}
            <label className="block font-semibold text-slate-700">
              Preferred Doctor (optional)

              <select
                className={fieldClass}
                value={form.doctorId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    doctorId: event.target.value,
                  }))
                }
                disabled={
                  !form.departmentId ||
                  loadingDoctors
                }
              >
                <option value="">
                  {loadingDoctors
                    ? "Loading doctors..."
                    : "Any available doctor"}
                </option>

                {doctors.map((doctor) => (
                  <option
                    key={doctor._id}
                    value={doctor._id}
                  >
                    {doctor.name}
                    {doctor.specialization
                      ? ` - ${doctor.specialization}`
                      : ""}
                  </option>
                ))}
              </select>
            </label>

            {/* DATE */}
            <label className="block font-semibold text-slate-700">
              Appointment Date

              <input
                type="date"
                className={fieldClass}
                min={getLocalDate()}
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                  }))
                }
                required
              />
            </label>

            {/* NOTES */}
            <label className="block font-semibold text-slate-700">
              Additional Notes

              <textarea
                rows="3"
                maxLength="1000"
                placeholder="Optional notes for your visit"
                className={fieldClass}
                value={form.notes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
              />
            </label>

            {/* PAYMENT BUTTON */}
            <button
              type="submit"
              disabled={
                busy ||
                loadingHospitals ||
                hospitals.length === 0 ||
                !form.hospitalId ||
                (!form.departmentId &&
                  !form.departmentName.trim())
              }
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-teal-600 p-4 font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy
                ? "Redirecting to Payment..."
                : "Proceed to Payment"}
              <FaArrowRight />
            </button>

            {!loadingHospitals &&
              hospitals.length === 0 && (
                <p className="text-sm text-slate-500">
                  No active hospitals are available yet.
                </p>
              )}

            {form.hospitalId &&
              !loadingDepartments &&
              departments.length === 0 && (
                <p className="text-sm text-slate-500">
                  No departments available. Type a new department name.
                </p>
              )}
          </form>

          {/* RIGHT SIDE */}
          <aside className="space-y-5">

            {/* CONSULTATION FEE */}
            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <FaHospital className="mb-4 text-3xl text-teal-600" />

              <h3 className="font-bold text-[#102B46]">
                Consultation Fee
              </h3>

              {selectedHospital ? (
                <>
                  <p className="mt-3 text-3xl font-bold text-teal-600">
                    ₹{consultationFee.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    {selectedHospital.name}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Select a hospital to view its consultation fee.
                </p>
              )}
            </div>

            {/* EASY BOOKING */}
            <div className="rounded-2xl bg-[#102B46] p-7 text-white">
              <FaCalendarCheck className="mb-5 text-4xl text-teal-400" />

              <h3 className="text-xl font-bold">
                Easy Booking
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                Complete your payment to confirm your appointment
                and receive your queue token.
              </p>
            </div>

            {/* DOCTORS */}
            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <FaUserDoctor className="mb-4 text-3xl text-teal-600" />

              <h3 className="font-bold text-[#102B46]">
                Verified Doctors
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Approved doctors appear here after hospital approval.
              </p>
            </div>

            {/* ONLINE AND WALK-IN */}
            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <FaHospital className="mb-4 text-3xl text-teal-600" />

              <h3 className="font-bold text-[#102B46]">
                Online & Walk-in
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Online bookings and hospital walk-ins share the same
                department queue.
              </p>
            </div>

            <Link
              to="/patient-dashboard"
              className="block rounded-xl border border-slate-200 bg-white p-4 text-center font-semibold text-slate-700"
            >
              Back to dashboard
            </Link>

          </aside>
        </div>
      </div>
    </div>
  );
}
