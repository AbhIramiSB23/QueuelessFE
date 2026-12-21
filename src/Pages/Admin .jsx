
import { useEffect, useState } from "react";
import {
  FaHospital,
  FaUserDoctor,
  FaUsers,
  FaPlus,
  FaTrash,
  FaCheck,
  FaXmark,
  FaLocationDot,
} from "react-icons/fa6";

import { api, clearSession, getSessionUser } from "../services/api";
import { useNavigate } from "react-router-dom";

const emptyHospital = {
  name: "",
  city: "",
  address: "",
  phone: "",
  consultationFee: 150,
  adminName: "",
  adminEmail: "",
  adminPhone: "",
  adminPassword: "",
};

const Admin = () => {
  const navigate = useNavigate();

  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState(emptyHospital);
  const [editingId, setEditingId] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const admin = getSessionUser();

  // LOAD ALL DATA
  const loadData = async () => {
    try {
      const [hospitalResult, doctorResult, patientResult] =
        await Promise.all([
          api("/management/hospitals"),
          api("/management/doctors?status=pending"),
          api("/management/patients"),
        ]);

      setHospitals(hospitalResult.hospitals || []);
      setDoctors(doctorResult.doctors || []);
      setPatients(patientResult.patients || []);

      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // CREATE OR UPDATE HOSPITAL
  const saveHospital = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    if (Number(form.consultationFee) < 1) {
      setError("Consultation fee must be at least ₹1.");
      return;
    }

    setBusy(true);

    try {
      const path = editingId
        ? `/management/hospitals/${editingId}`
        : "/management/hospitals";

      const method = editingId ? "PATCH" : "POST";

      const body = editingId
        ? {
            name: form.name,
            city: form.city,
            address: form.address,
            phone: form.phone,
            consultationFee: Number(form.consultationFee),
          }
        : {
            name: form.name,
            city: form.city,
            address: form.address,
            phone: form.phone,
            consultationFee: Number(form.consultationFee),
            admin: {
              name: form.adminName,
              email: form.adminEmail,
              phone: form.adminPhone,
              password: form.adminPassword,
            },
          };

      await api(path, {
        method,
        body: JSON.stringify(body),
      });

      setNotice(
        editingId
          ? "Hospital updated successfully."
          : "Hospital and administrator created successfully."
      );

      setForm(emptyHospital);
      setEditingId("");
      setShowForm(false);

      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  // EDIT HOSPITAL
  const editHospital = (hospital) => {
    setForm({
      ...emptyHospital,
      name: hospital.name,
      city: hospital.city,
      address: hospital.address || "",
      phone: hospital.phone || "",
      consultationFee: hospital.consultationFee ?? 150,
    });

    setEditingId(hospital._id);
    setShowForm(true);
    setError("");
    setNotice("");
  };

  // ACTIVATE / DEACTIVATE HOSPITAL
  const changeHospitalStatus = async (hospital) => {
    setError("");
    setNotice("");

    try {
      const status =
        hospital.status === "active" ? "inactive" : "active";

      await api(`/management/hospitals/${hospital._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setNotice(`Hospital ${status} successfully.`);

      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  // DELETE HOSPITAL
  const deleteHospital = async (hospital) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${hospital.name}?`
    );

    if (!confirmDelete) return;

    try {
      await api(`/management/hospitals/${hospital._id}`, {
        method: "DELETE",
      });

      setNotice("Hospital deleted successfully.");

      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  // APPROVE / REJECT DOCTOR
  const setDoctorStatus = async (doctorId, status) => {
    try {
      await api(`/management/doctors/${doctorId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setNotice(`Doctor ${status} successfully.`);

      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  // LOGOUT
  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-teal-600">
              ADMINISTRATION
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Welcome, {admin?.name || "Administrator"}.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
          >
            Logout
          </button>
        </header>

        {/* ERROR AND SUCCESS MESSAGE */}
        {error && (
          <p className="mb-4 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {notice && (
          <p className="mb-4 rounded-xl bg-green-50 p-4 text-green-700">
            {notice}
          </p>
        )}

        {/* DASHBOARD CARDS */}
        <div className="mb-8 grid gap-5 sm:grid-cols-3">
          <Metric
            icon={<FaHospital />}
            label="Hospitals"
            value={hospitals.length}
          />

          <Metric
            icon={<FaUserDoctor />}
            label="Pending Doctor Requests"
            value={doctors.length}
          />

          <Metric
            icon={<FaUsers />}
            label="Registered Patients"
            value={patients.length}
          />
        </div>

        {/* HOSPITAL MANAGEMENT */}
        <section className="mb-6 rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#102B46]">
                Manage Hospitals
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Create hospitals and manage administrators.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingId("");
                setForm(emptyHospital);
                setShowForm(!showForm);
                setError("");
                setNotice("");
              }}
              className="flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white"
            >
              <FaPlus />
              Add Hospital
            </button>
          </div>

          {/* HOSPITAL FORM */}
          {showForm && (
            <form
              onSubmit={saveHospital}
              className="mb-6 grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2"
            >
              <Input
                label="Hospital name"
                value={form.name}
                onChange={(value) =>
                  setForm({ ...form, name: value })
                }
                required
              />

              <Input
                label="City"
                value={form.city}
                onChange={(value) =>
                  setForm({ ...form, city: value })
                }
                required
              />

              <Input
                label="Address"
                value={form.address}
                onChange={(value) =>
                  setForm({ ...form, address: value })
                }
              />

              <Input
                label="Phone"
                value={form.phone}
                onChange={(value) =>
                  setForm({ ...form, phone: value })
                }
              />

              {/* NEW CONSULTATION FEE FIELD */}
              <Input
                label="Consultation Fee (₹)"
                type="number"
                value={form.consultationFee}
                onChange={(value) =>
                  setForm({ ...form, consultationFee: value })
                }
                required
                min="1"
              />

              {!editingId && (
                <>
                  <h3 className="font-semibold text-[#102B46] sm:col-span-2">
                    Initial Hospital Administrator
                  </h3>

                  <Input
                    label="Administrator name"
                    value={form.adminName}
                    onChange={(value) =>
                      setForm({ ...form, adminName: value })
                    }
                    required
                  />

                  <Input
                    label="Administrator email"
                    type="email"
                    value={form.adminEmail}
                    onChange={(value) =>
                      setForm({ ...form, adminEmail: value })
                    }
                    required
                  />

                  <Input
                    label="Administrator phone"
                    value={form.adminPhone}
                    onChange={(value) =>
                      setForm({ ...form, adminPhone: value })
                    }
                  />

                  <Input
                    label="Initial password (8+ characters)"
                    type="password"
                    value={form.adminPassword}
                    onChange={(value) =>
                      setForm({ ...form, adminPassword: value })
                    }
                    required
                    minLength={8}
                  />
                </>
              )}

              <div className="flex gap-3 sm:col-span-2">
                <button
                  disabled={busy}
                  className="rounded-lg bg-teal-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
                >
                  {busy
                    ? "Saving..."
                    : editingId
                    ? "Save changes"
                    : "Create hospital"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId("");
                    setForm(emptyHospital);
                  }}
                  className="rounded-lg border px-5 py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* HOSPITAL LIST */}
          {hospitals.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
              No hospitals have been created.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {hospitals.map((hospital) => (
                <article
                  key={hospital._id}
                  className="rounded-2xl border border-slate-200 p-5"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-2xl text-teal-600">
                    <FaHospital />
                  </div>

                  <h3 className="text-lg font-bold text-[#102B46]">
                    {hospital.name}
                  </h3>

                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <FaLocationDot />
                    {hospital.city}
                  </p>

                  <p className="mt-2 text-sm font-semibold text-teal-700">
                    Consultation Fee: ₹{hospital.consultationFee ?? 150}
                  </p>

                  <p className="mt-3 text-sm capitalize text-slate-600">
                    Status: {hospital.status}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => editHospital(hospital)}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => changeHospitalStatus(hospital)}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold"
                    >
                      {hospital.status === "active"
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                    <button
                      onClick={() => deleteHospital(hospital)}
                      className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                    >
                      <FaTrash />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* DOCTOR MANAGEMENT */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-[#102B46]">
            Doctor Registration Requests
          </h2>

          <p className="mb-5 mt-1 text-sm text-slate-500">
            Approve doctors to make them available for appointments.
          </p>

          {doctors.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
              No pending doctor requests.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Doctor</th>
                    <th className="p-3">Specialization</th>
                    <th className="p-3">Hospital</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {doctors.map((doctor) => (
                    <tr
                      key={doctor._id}
                      className="border-b last:border-0"
                    >
                      <td className="p-3">
                        <strong>{doctor.name}</strong>
                        <div className="text-slate-500">
                          {doctor.email}
                        </div>
                      </td>

                      <td className="p-3">
                        {doctor.specialization}
                      </td>

                      <td className="p-3">
                        {doctor.hospitalId?.name || "—"}
                      </td>

                      <td className="p-3">
                        {doctor.departmentId?.name || "—"}
                      </td>

                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              setDoctorStatus(doctor._id, "active")
                            }
                            className="flex items-center gap-1 rounded-lg bg-green-50 px-3 py-2 text-green-700"
                          >
                            <FaCheck />
                            Approve
                          </button>

                          <button
                            onClick={() =>
                              setDoctorStatus(doctor._id, "rejected")
                            }
                            className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-red-700"
                          >
                            <FaXmark />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
};

// DASHBOARD METRIC
function Metric({ icon, label, value }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-4 text-3xl text-teal-600">
        {icon}
      </div>

      <p className="text-slate-500">{label}</p>

      <p className="mt-2 text-3xl font-bold text-[#102B46]">
        {value}
      </p>
    </section>
  );
}

// INPUT COMPONENT
function Input({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  minLength,
  min,
}) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}

      <input
        type={type}
        required={required}
        minLength={minLength}
        min={min}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-3 font-normal"
      />
    </label>
  );
}

export default Admin;
