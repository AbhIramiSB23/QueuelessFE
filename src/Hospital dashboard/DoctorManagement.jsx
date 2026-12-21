import { useEffect, useMemo, useState } from "react";
import HospitalSidebar from "../Hospital dashboard/HospitalSidebar";
import { FaUserDoctor, FaMagnifyingGlass } from "react-icons/fa6";
import { api } from "../services/api";

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/management/doctors")
      .then(({ doctors: records }) => { if (active) setDoctors(records); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  const visibleDoctors = useMemo(() => doctors.filter((doctor) =>
    `${doctor.name} ${doctor.email} ${doctor.specialization} ${doctor.departmentId?.name || ""}`.toLowerCase().includes(search.toLowerCase()),
  ), [doctors, search]);

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <HospitalSidebar />
      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mb-8"><h1 className="text-2xl font-bold text-[#102B46]">Doctor Management</h1><p className="mt-1 text-sm text-slate-500">Doctors assigned to your hospital.</p></div>
        {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        <div className="mb-8 grid gap-5 sm:grid-cols-3">
          <Metric label="Total Doctors" value={doctors.length} />
          <Metric label="Active Doctors" value={doctors.filter(({ status }) => status === "active").length} />
          <Metric label="Pending Approval" value={doctors.filter(({ status }) => status === "pending").length} />
        </div>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><h2 className="text-lg font-bold text-[#102B46]">Registered Doctors</h2><p className="mt-1 text-sm text-slate-500">Approval is managed by the QueueLess administrator.</p></div><label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3"><FaMagnifyingGlass className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctors" className="outline-none" /></label></div>
          {visibleDoctors.length === 0 ? <p className="rounded-xl bg-slate-50 p-7 text-center text-slate-500">No matching doctors.</p> : <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead><tr className="border-b text-slate-500"><th className="p-3">Doctor</th><th className="p-3">Department</th><th className="p-3">Specialization</th><th className="p-3">Contact</th><th className="p-3">Status</th></tr></thead>
              <tbody>{visibleDoctors.map((doctor) => <tr key={doctor._id} className="border-b last:border-0"><td className="p-3"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700"><FaUserDoctor /></span><span><strong className="block text-[#102B46]">{doctor.name}</strong><span className="text-xs text-slate-500">{doctor.email}</span></span></div></td><td className="p-3">{doctor.departmentId?.name || "—"}</td><td className="p-3">{doctor.specialization || "—"}</td><td className="p-3">{doctor.phone || "—"}</td><td className="p-3"><span className={`rounded-full px-3 py-1 text-xs capitalize ${doctor.status === "active" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{doctor.status}</span></td></tr>)}</tbody>
            </table>
          </div>}
        </section>
      </main>
    </div>
  );
};

function Metric({ label, value }) {
  return <section className="rounded-2xl bg-white p-5 shadow-sm"><FaUserDoctor className="text-xl text-teal-600" /><p className="mt-3 text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-[#102B46]">{value}</p></section>;
}

export default DoctorManagement;
