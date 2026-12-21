
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaHospital,
  FaClock,
  FaTicket,
  FaRobot,
  FaUserDoctor,
  FaArrowRight,
  FaShieldHeart,
} from "react-icons/fa6";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import { api } from "../services/api";

export default function Home() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api("/catalog/overview")
      .then((data) => {
        if (active) setOverview(data.overview || data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Header />

      <main className="min-h-screen bg-slate-50">
        <section className="bg-[#102B46] px-6 py-20 text-white md:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
            <div>
              <p className="mb-4 font-semibold tracking-widest text-teal-400">
                SMART HEALTHCARE EXPERIENCE
              </p>

              <h1 className="text-4xl font-bold leading-tight md:text-6xl">
                Less Waiting.
                <span className="text-teal-400"> Better Care.</span>
              </h1>

              <p className="mt-6 text-lg leading-8 text-slate-300">
                Experience a smarter way to manage hospital visits.
                Book tokens online, track your queue and plan your visit
                with QueueLess.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/booking"
                  className="flex items-center gap-3 rounded-lg bg-teal-500 px-7 py-3 font-semibold hover:bg-teal-600"
                >
                  Book Your Token <FaArrowRight />
                </Link>

                <Link
                  to="/queue-tracking"
                  className="rounded-lg border border-white px-7 py-3 hover:bg-white hover:text-[#102B46]"
                >
                  Track Queue
                </Link>
              </div>

              <div className="mt-12 flex gap-8">
                <div>
                  <h3 className="text-3xl font-bold text-teal-400">24/7</h3>
                  <p className="text-sm text-slate-300">Online Access</p>
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-teal-400">Smart</h3>
                  <p className="text-sm text-slate-300">Queue Tracking</p>
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-teal-400">Easy</h3>
                  <p className="text-sm text-slate-300">Token Booking</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 text-[#102B46] shadow-2xl md:p-10">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Queue Overview</p>
                  <h2 className="text-2xl font-bold">Today's Activity</h2>
                </div>
                <div className="rounded-2xl bg-teal-100 p-4 text-teal-700">
                  <FaHospital className="text-3xl" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <OverviewCard
                  icon={<FaTicket />}
                  value={overview?.tokensIssued ?? "—"}
                  label="Tokens Issued Today"
                />
                <OverviewCard
                  icon={<FaClock />}
                  value={overview?.waiting ?? "—"}
                  label="Patients in Queue"
                />
                <OverviewCard
                  icon={<FaUserDoctor />}
                  value={overview?.doctors ?? "—"}
                  label="Available Doctors"
                />
                <OverviewCard
                  icon={<FaShieldHeart />}
                  value={overview?.hospitals ?? "—"}
                  label="Active Hospitals"
                />
              </div>

              <p className="mt-5 text-xs text-slate-400">
                {error || "Live overview from QueueLess hospitals"}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 text-center">
            <p className="font-semibold text-teal-600">OUR SERVICES</p>
            <h2 className="mt-2 text-3xl font-bold text-[#102B46] md:text-4xl">
              Healthcare Made Simpler
            </h2>
            <p className="mt-3 text-slate-500">
              Everything you need for a smoother hospital visit.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <ServiceCard
              icon={<FaTicket />}
              title="Online Booking"
              description="Book your hospital token from anywhere."
            />
            <ServiceCard
              icon={<FaClock />}
              title="Queue Tracking"
              description="View your queue position and estimated waiting time."
            />
            <ServiceCard
              icon={<FaRobot />}
              title="AI Assistant"
              description="Get assistance with common patient questions."
            />
            <ServiceCard
              icon={<FaUserDoctor />}
              title="Doctor Selection"
              description="Explore departments and available doctors."
            />
          </div>
        </section>

        <section className="bg-teal-600 px-6 py-16 text-center text-white">
          <h2 className="text-3xl font-bold">
            Your Time Matters. Your Health Matters.
          </h2>
          <p className="mt-4 text-teal-50">
            Start your smarter hospital experience with QueueLess.
          </p>
          <Link
            to="/register"
            className="mt-7 inline-block rounded-lg bg-white px-8 py-3 font-bold text-teal-700 hover:bg-slate-100"
          >
            Get Started
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function OverviewCard({ icon, value, label }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-5">
      <div className="mb-3 text-2xl text-teal-600">{icon}</div>
      <h3 className="text-3xl font-bold">{value}</h3>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

function ServiceCard({ icon, title, description }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
      <div className="mb-5 text-3xl text-teal-600">{icon}</div>
      <h3 className="text-xl font-bold text-[#102B46]">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-500">
        {description}
      </p>
    </div>
  );
}
