import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import HospitalSidebar from "../Hospital dashboard/HospitalSidebar";
import { FaTicket, FaClock, FaUsers, FaPlus } from "react-icons/fa6";
import { FaCheckCircle } from "react-icons/fa";
import { api } from "../services/api";

const QueueManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");

  const loadQueue = async () => {
    try {
      const { appointments: records } = await api("/appointments/queue");
      setAppointments(records);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    let active = true;
    api("/appointments/queue")
      .then(({ appointments: records }) => { if (active) setAppointments(records); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  const visibleAppointments = useMemo(() => appointments.filter((item) => {
    const text = `${item.token} ${item.patientName} ${item.departmentId?.name || ""}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (!statusFilter || item.status === statusFilter);
  }), [appointments, search, statusFilter]);
  const updateStatus = async (id, status) => {
    try {
      await api(`/appointments/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      await loadQueue();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const waiting = appointments.filter(({ status }) => status === "waiting").length;
  const consulting = appointments.filter(({ status }) => status === "consulting").length;
  const completed = appointments.filter(({ status }) => status === "completed").length;

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <HospitalSidebar />
      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-2xl font-bold text-[#102B46] md:text-3xl">Queue Management</h1><p className="mt-2 text-sm text-slate-500">Manage today's live patient queue.</p></div>
          <Link to="/register-walkin" className="flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white"><FaPlus /> Register Walk-in</Link>
        </div>
        {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<FaTicket />} label="Tokens Today" value={appointments.length} />
          <Metric icon={<FaClock />} label="Waiting" value={waiting} />
          <Metric icon={<FaUsers />} label="Consulting" value={consulting} />
          <Metric icon={<FaCheckCircle />} label="Completed" value={completed} />
        </div>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div><h2 className="text-lg font-bold text-[#102B46]">Patient Token Details</h2><p className="mt-1 text-sm text-slate-500">Select the next status as patients move through care.</p></div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search token or patient" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-teal-500" />
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"><option value="">All statuses</option><option value="waiting">Waiting</option><option value="consulting">Consulting</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select>
            </div>
          </div>
          {visibleAppointments.length === 0 ? <p className="rounded-xl bg-slate-50 p-7 text-center text-slate-500">{appointments.length ? "No tokens match these filters." : "No tokens have been issued for today."}</p> : <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead><tr className="border-b text-slate-500"><th className="p-3">Token</th><th className="p-3">Patient</th><th className="p-3">Department</th><th className="p-3">Doctor</th><th className="p-3">Type</th><th className="p-3">Status</th><th className="p-3">Update</th></tr></thead>
              <tbody>{visibleAppointments.map((item) => <tr key={item._id} className="border-b last:border-0"><td className="p-3 font-bold text-[#102B46]">{item.token}</td><td className="p-3">{item.patientName}<div className="text-xs text-slate-500">{item.patientPhone}</div></td><td className="p-3">{item.departmentId?.name || "—"}</td><td className="p-3">{item.doctorId?.name || "Unassigned"}</td><td className="p-3 capitalize">{item.appointmentType}</td><td className="p-3"><span className="rounded-full bg-slate-100 px-3 py-1 capitalize">{item.status}</span></td><td className="p-3"><select aria-label={`Update status for ${item.token}`} value={item.status} onChange={(event) => updateStatus(item._id, event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 capitalize"><option value="waiting">Waiting</option><option value="consulting">Consulting</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody>
            </table>
          </div>}
          <div className="mt-5 flex items-center justify-between text-sm text-slate-500"><p>Showing {visibleAppointments.length} of {appointments.length} tokens</p><button onClick={loadQueue} className="font-semibold text-teal-700">Refresh queue</button></div>
        </section>
      </main>
    </div>
  );
};

function Metric({ icon, label, value }) {
  return <section className="rounded-2xl bg-white p-5 shadow-sm"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-xl text-teal-600">{icon}</div><p className="mt-4 text-sm text-slate-500">{label}</p><h2 className="mt-2 text-3xl font-bold text-[#102B46]">{value}</h2></section>;
}

export default QueueManagement;
