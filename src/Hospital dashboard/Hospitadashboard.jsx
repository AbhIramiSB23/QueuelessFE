
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaHospital,
  FaUserDoctor,
  FaUsers,
  FaClock,
  FaCalendarCheck,
  FaListCheck,
  FaPlus,
  FaXmark,
  FaPen,
  FaTrash,
} from "react-icons/fa6";

import HospitalSidebar from "./HospitalSidebar";
import { api, getSessionUser } from "../services/api";

const emptyDoctor = {
  name: "",
  email: "",
  password: "",
  phone: "",
  departmentName: "",
  specialization: "",
  experienceYears: 0,
};

const Hospitaldashboard = () => {
  const user = getSessionUser();

  const [stats, setStats] = useState(null);
  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [queue, setQueue] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [doctorForm, setDoctorForm] = useState(emptyDoctor);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================
  const loadData = async () => {
    if (!user?.hospitalId) return;

    try {
      setError("");

      const [
        statsResult,
        doctorResult,
        departmentResult,
        queueResult,
        hospitalResult,
      ] = await Promise.all([
        api("/management/stats"),
        api("/management/doctors"),
        api(`/catalog/departments?hospitalId=${encodeURIComponent(user.hospitalId)}`),
        api("/appointments/queue"),
        api("/catalog/hospitals"),
      ]);

      setStats(statsResult);
      setDoctors(doctorResult.doctors || []);
      setDepartments(departmentResult.departments || []);
      setQueue(queueResult.appointments || []);

      setHospital(
        (hospitalResult.hospitals || []).find(
          (item) => String(item._id) === String(user.hospitalId)
        ) || null
      );
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.hospitalId]);

  // ==========================================
  // FORM CHANGE
  // ==========================================
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setDoctorForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // OPEN ADD FORM
  // ==========================================
  const openAddForm = () => {
    setDoctorForm(emptyDoctor);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================
  const openEditForm = (doctor) => {
    setDoctorForm({
      name: doctor.name || "",
      email: doctor.email || "",
      password: "",
      phone: doctor.phone || "",
      departmentName: doctor.departmentId?.name || "",
      specialization: doctor.specialization || "",
      experienceYears: doctor.experienceYears || 0,
    });

    setEditingId(doctor._id);
    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // ADD OR UPDATE DOCTOR
  // ==========================================
  const handleDoctorSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !doctorForm.name.trim() ||
      !doctorForm.email.trim() ||
      !doctorForm.departmentName.trim() ||
      !doctorForm.specialization.trim()
    ) {
      setError("Please fill all required doctor details.");
      return;
    }

    if (!editingId && !doctorForm.password) {
      setError("Please enter doctor password.");
      return;
    }

    if (!editingId && doctorForm.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const body = {
        name: doctorForm.name.trim(),
        email: doctorForm.email.trim(),
        phone: doctorForm.phone,
        departmentName: doctorForm.departmentName.trim(),
        specialization: doctorForm.specialization.trim(),
        experienceYears: Number(doctorForm.experienceYears) || 0,
      };

      if (!editingId) {
        body.password = doctorForm.password;

        await api("/management/doctors", {
          method: "POST",
          body: JSON.stringify(body),
        });

        setSuccess("Doctor added successfully!");
      } else {
        await api(`/management/doctors/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });

        setSuccess("Doctor updated successfully!");
      }

      setDoctorForm(emptyDoctor);
      setEditingId(null);
      setShowForm(false);

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save doctor.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE DOCTOR
  // ==========================================
  const handleDeleteDoctor = async (doctor) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete Dr. ${doctor.name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api(`/management/doctors/${doctor._id}`, {
        method: "DELETE",
      });

      setSuccess(`Dr. ${doctor.name} deleted successfully.`);

      if (editingId === doctor._id) {
        setEditingId(null);
        setShowForm(false);
        setDoctorForm(emptyDoctor);
      }

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete doctor.");
    }
  };

  // ==========================================
  // GET ID
  // ==========================================
  const getId = (value) => {
    if (!value) return "";
    return String(value._id || value.id || value);
  };

  // ==========================================
  // GET DOCTOR APPOINTMENTS
  // ==========================================
  const getDoctorPatients = (doctor) => {
    return queue.filter(
      (appointment) =>
        getId(appointment.doctorId) === String(doctor._id)
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <HospitalSidebar />

      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* HEADER */}
        <div className="mb-8 flex items-center justify-between gap-5">
          <div>
            <h1 className="text-2xl font-bold text-[#102B46]">
              Hospital Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Live overview for {hospital?.name || "your hospital"}.
            </p>
          </div>

          <div className="hidden items-center gap-3 rounded-xl bg-white p-3 sm:flex">
            <FaHospital className="text-teal-600" />
            <span className="text-sm font-semibold text-[#102B46]">
              {user?.name}
            </span>
          </div>
        </div>

        {/* MESSAGES */}
        {error && (
          <p className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-5 rounded-xl bg-green-50 p-4 font-medium text-green-700">
            {success}
          </p>
        )}

        {!user?.hospitalId && (
          <p className="mb-6 rounded-xl bg-red-50 p-4 text-red-700">
            Your account is not linked to a hospital.
          </p>
        )}

        {/* HOSPITAL OVERVIEW */}
        <section className="mb-8 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-white p-6 shadow-sm">
          <div>
            <p className="text-sm text-slate-500">
              Hospital Overview
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#102B46]">
              {hospital?.name || "QueueLess Hospital"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {hospital?.city || ""}
              {hospital?.address ? ` · ${hospital.address}` : ""}
            </p>

            <p className="mt-3 text-sm font-semibold text-green-700">
              {hospital?.status === "active"
                ? "Hospital Active"
                : hospital
                ? "Hospital Inactive"
                : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-8">
            <SmallStat
              label="Departments"
              value={departments.length}
            />

            <SmallStat
              label="Working Doctors"
              value={doctors.filter(
                (doctor) => doctor.status === "active"
              ).length}
            />
          </div>
        </section>

        {/* METRICS */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Metric
            icon={<FaUserDoctor />}
            label="Total Doctors"
            value={stats?.doctors ?? "—"}
          />

          <Metric
            icon={<FaUsers />}
            label="Patients Served"
            value={stats?.patients ?? "—"}
          />

          <Metric
            icon={<FaClock />}
            label="Waiting Patients"
            value={stats?.waiting ?? "—"}
          />

          <Metric
            icon={<FaCalendarCheck />}
            label="Appointments"
            value={stats?.appointments ?? "—"}
          />
        </div>

        {/* DOCTOR OVERVIEW */}
        <section className="mb-6 rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#102B46]">
                Doctor Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add, edit and delete doctors in your hospital.
              </p>
            </div>

            <button
              type="button"
              onClick={showForm ? () => {
                setShowForm(false);
                setEditingId(null);
                setDoctorForm(emptyDoctor);
              } : openAddForm}
              className="flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700"
            >
              {showForm ? <FaXmark /> : <FaPlus />}
              {showForm ? "Close Form" : "Add Doctor"}
            </button>
          </div>

          {/* ADD / EDIT FORM */}
          {showForm && (
            <form
              onSubmit={handleDoctorSubmit}
              className="mb-7 rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <h3 className="mb-5 text-lg font-bold text-[#102B46]">
                {editingId ? "Edit Doctor" : "Add New Doctor"}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <FormInput
                  label="Doctor Name *"
                  name="name"
                  value={doctorForm.name}
                  onChange={handleFormChange}
                  placeholder="Enter doctor name"
                  required
                />

                <FormInput
                  label="Email *"
                  type="email"
                  name="email"
                  value={doctorForm.email}
                  onChange={handleFormChange}
                  placeholder="doctor@example.com"
                  required
                />

                {!editingId && (
                  <FormInput
                    label="Password *"
                    type="password"
                    name="password"
                    value={doctorForm.password}
                    onChange={handleFormChange}
                    placeholder="Minimum 8 characters"
                    required
                  />
                )}

                <FormInput
                  label="Phone"
                  name="phone"
                  value={doctorForm.phone}
                  onChange={handleFormChange}
                  placeholder="Enter phone number"
                />

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Department *
                  </label>

                  <input
                    list="department-options"
                    name="departmentName"
                    value={doctorForm.departmentName}
                    onChange={handleFormChange}
                    placeholder="Type or select department"
                    className="w-full rounded-xl border bg-white p-3 outline-none focus:border-teal-600"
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

                  <p className="mt-1 text-xs text-slate-500">
                    Select an existing department or type a new one.
                  </p>
                </div>

                <FormInput
                  label="Specialization *"
                  name="specialization"
                  value={doctorForm.specialization}
                  onChange={handleFormChange}
                  placeholder="Example: Cardiologist"
                  required
                />

                <FormInput
                  label="Experience (Years)"
                  type="number"
                  name="experienceYears"
                  value={doctorForm.experienceYears}
                  onChange={handleFormChange}
                  min="0"
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#102B46] px-6 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {loading
                    ? "Please wait..."
                    : editingId
                    ? "Update Doctor"
                    : "Add Doctor"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setDoctorForm(emptyDoctor);
                  }}
                  className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* DOCTOR LIST */}
          {doctors.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-slate-500">
              No doctors added yet. Click Add Doctor to register a doctor.
            </p>
          ) : (
            <div className="space-y-3">
              {doctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-[#102B46]">
                      Dr. {doctor.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {doctor.email}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {doctor.departmentId?.name || "No department"}
                      {" · "}
                      {doctor.specialization || "No specialization"}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        doctor.status === "active"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {doctor.status}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(doctor)}
                      className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      <FaPen />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteDoctor(doctor)}
                      className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      <FaTrash />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* DOCTOR-WISE PATIENTS */}
        <section className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#102B46]">
            Doctor's Patients
          </h2>

          <p className="mb-5 mt-1 text-sm text-slate-500">
            Patients linked to each doctor's appointments
          </p>

          {doctors.length === 0 ? (
            <p className="text-slate-500">No doctors available.</p>
          ) : (
            <div className="space-y-4">
              {doctors.map((doctor) => {
                const patients = getDoctorPatients(doctor);

                return (
                  <div
                    key={doctor._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-[#102B46]">
                          Dr. {doctor.name}
                        </h3>

                        <p className="text-sm text-slate-500">
                          {doctor.specialization || "Doctor"}
                        </p>
                      </div>

                      <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
                        {patients.length} Appointments
                      </span>
                    </div>

                    {patients.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">
                        No patients assigned yet.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-2">
                        {patients.map((appointment) => (
                          <div
                            key={appointment._id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                          >
                            <div>
                              <p className="font-medium text-[#102B46]">
                                {appointment.patientId?.name ||
                                  appointment.patient?.name ||
                                  "Patient"}
                              </p>

                              <p className="text-xs text-slate-500">
                                {appointment.patientId?.email ||
                                  appointment.patient?.email ||
                                  ""}
                              </p>
                            </div>

                            <span className="text-sm capitalize text-slate-600">
                              {appointment.status || "waiting"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* LIVE QUEUE AND DEPARTMENTS */}
        <div className="grid gap-6 xl:grid-cols-3">

          <section className="rounded-2xl bg-[#102B46] p-6 text-white xl:col-span-1">
            <h2 className="text-lg font-bold">Live Queue</h2>

            <p className="mt-1 text-sm text-slate-300">
              Queue status for today
            </p>

            <p className="mt-7 text-sm text-slate-300">
              Patients waiting
            </p>

            <p className="mt-2 text-4xl font-bold">
              {queue.filter(
                ({ status }) => status === "waiting"
              ).length}
            </p>

            <div className="my-6 border-t border-slate-600" />

            <div className="flex justify-between text-sm">
              <span className="text-slate-300">Consulting</span>
              <strong>
                {queue.filter(
                  ({ status }) => status === "consulting"
                ).length}
              </strong>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-slate-300">Completed</span>
              <strong>
                {queue.filter(
                  ({ status }) => status === "completed"
                ).length}
              </strong>
            </div>

            <Link
              to="/queue-management"
              className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-teal-600 p-3 text-sm font-semibold"
            >
              <FaListCheck /> Manage Queue
            </Link>
          </section>

          {/* DEPARTMENTS */}
          <section className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#102B46]">
                  Departments
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Active hospital departments
                </p>
              </div>

              <Link
                to="/department"
                className="text-sm font-semibold text-teal-700"
              >
                Manage
              </Link>
            </div>

            {departments.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {departments.map((department) => (
                  <div
                    key={department._id}
                    className="rounded-xl bg-slate-50 p-4"
                  >
                    <p className="font-semibold text-[#102B46]">
                      {department.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {department.description || "Department"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500">
                No active departments yet.
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

// ==========================================
// SMALL COMPONENTS
// ==========================================
function Metric({ icon, label, value }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="text-xl text-teal-600">{icon}</div>
      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <h2 className="mt-2 text-3xl font-bold text-[#102B46]">
        {value}
      </h2>
    </section>
  );
}

function SmallStat({ label, value }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#102B46]">
        {value}
      </p>
    </div>
  );
}

function FormInput({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  min,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        className="w-full rounded-xl border bg-white p-3 outline-none focus:border-teal-600"
      />
    </div>
  );
}

export default Hospitaldashboard;
