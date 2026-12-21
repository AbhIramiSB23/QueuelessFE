import { useEffect, useMemo, useState } from "react";
import HospitalSidebar from "../Hospital dashboard/HospitalSidebar";
import { FaUsers, FaMagnifyingGlass, FaUser } from "react-icons/fa6";
import { api } from "../services/api";

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/management/patients")
      .then(({ patients: records }) => { if (active) setPatients(records); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  const visiblePatients = useMemo(() => patients.filter((patient) =>
    `${patient.name} ${patient.email} ${patient.phone}`.toLowerCase().includes(search.toLowerCase()),
  ), [patients, search]);

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <HospitalSidebar />
      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mb-8"><h1 className="text-2xl font-bold text-[#102B46]">Patient Management</h1><p className="mt-1 text-sm text-slate-500">Patients with appointments at your hospital.</p></div>
        {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-xl text-teal-600"><FaUsers /></div><h2 className="text-lg font-bold text-[#102B46]">Registered Patients <span className="text-slate-500">({patients.length})</span></h2></div><label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3"><FaMagnifyingGlass className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patients" className="outline-none" /></label></div>
          {visiblePatients.length === 0 ? <p className="rounded-xl bg-slate-50 p-7 text-center text-slate-500">No matching patients have booked at this hospital yet.</p> : <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead><tr className="border-b text-slate-500"><th className="p-3">Patient</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Registered</th></tr></thead>
              <tbody>{visiblePatients.map((patient) => <tr key={patient._id} className="border-b last:border-0"><td className="p-3"><span className="mr-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-teal-700"><FaUser /></span><strong className="text-[#102B46]">{patient.name}</strong></td><td className="p-3">{patient.email}</td><td className="p-3">{patient.phone || "—"}</td><td className="p-3">{new Date(patient.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
            </table>
          </div>}
        </section>
      </main>
    </div>
  );
};

export default PatientManagement;
