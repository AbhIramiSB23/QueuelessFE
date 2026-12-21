
import { useEffect, useState } from "react";
import HospitalSidebar from "./HospitalSidebar";
import { api } from "../services/api";

export default function Department() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const loadDepartments = async () => {
    const result = await api("/management/departments");
    setDepartments(result.departments || []);
  };

  useEffect(() => {
    let active = true;

    api("/management/departments")
      .then((result) => {
        if (active) setDepartments(result.departments || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const createDepartment = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    try {
      await api("/management/departments", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
        }),
      });

      setForm({ name: "", description: "" });
      setNotice("Department added successfully.");
      await loadDepartments();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleDepartment = async (department) => {
    setError("");
    setNotice("");

    try {
      await api(`/management/departments/${department._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          active: !department.active,
        }),
      });

      setNotice(
        `${department.name} ${
          department.active ? "deactivated" : "activated"
        } successfully.`
      );

      await loadDepartments();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <HospitalSidebar />

      <main className="min-w-0 flex-1 p-6 md:p-10">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold text-[#102B46]">
            Department Management
          </h1>

          <p className="mt-2 text-slate-500">
            Manage departments in your hospital.
          </p>

          {error && (
            <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}

          {notice && (
            <p className="mt-5 rounded-xl bg-green-50 p-4 text-green-700">
              {notice}
            </p>
          )}

          <form
            onSubmit={createDepartment}
            className="mt-7 grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-[1fr_2fr_auto]"
          >
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="Department name"
              className="rounded-xl border border-slate-200 px-4 py-3"
            />

            <input
              maxLength={500}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="Description (optional)"
              className="rounded-xl border border-slate-200 px-4 py-3"
            />

            <button
              disabled={busy}
              className="rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Adding..." : "Add Department"}
            </button>
          </form>

          <section className="mt-7 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#102B46]">
              Departments ({departments.length})
            </h2>

            {departments.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-7 text-center text-slate-500">
                No departments yet.
              </p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {departments.map((department) => (
                  <article
                    key={department._id}
                    className="rounded-2xl border border-slate-200 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          department.active
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {department.active ? "Active" : "Inactive"}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleDepartment(department)}
                        className="text-sm font-semibold text-teal-700"
                      >
                        {department.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#102B46]">
                      {department.name}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {department.description || "No description provided."}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
