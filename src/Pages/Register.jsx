
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaHospital,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaUsers,
  FaLocationDot,
} from "react-icons/fa6";

import {
  api,
  dashboardForRole,
  saveSession,
} from "../services/api";

const initialData = {
  fullName: "",
  email: "",
  phone: "",
  userType: "patient",
  password: "",
  confirmPassword: "",
  hospitalId: "",
  departmentName: "",
  specialization: "",
  hospitalName: "",
  hospitalCity: "",
  hospitalAddress: "",
  hospitalPhone: "",
};

const Register = () => {
  const navigate = useNavigate();

  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingHospitals, setLoadingHospitals] = useState(true);

  const [userData, setUserData] = useState(initialData);

  useEffect(() => {
    let active = true;

    const loadHospitals = async () => {
      try {
        const result = await api("/catalog/hospitals");

        if (active) {
          setHospitals(result.hospitals || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoadingHospitals(false);
      }
    };

    loadHospitals();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUserData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "userType"
        ? {
            hospitalId: "",
            departmentName: "",
            specialization: "",
            hospitalName: "",
            hospitalCity: "",
            hospitalAddress: "",
            hospitalPhone: "",
          }
        : {}),
    }));

    setError("");
    setNotice("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setNotice("");

    if (userData.password !== userData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (userData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      userData.userType === "doctor" &&
      !userData.hospitalId
    ) {
      setError("Please select a hospital.");
      return;
    }

    if (
      userData.userType === "doctor" &&
      (!userData.departmentName.trim() ||
        !userData.specialization.trim())
    ) {
      setError("Please enter department and specialization.");
      return;
    }

    if (
      userData.userType === "hospitalAdmin" &&
      (!userData.hospitalName.trim() ||
        !userData.hospitalCity.trim())
    ) {
      setError("Hospital name and city are required.");
      return;
    }

    setBusy(true);

    try {
      const body = {
        name: userData.fullName.trim(),
        email: userData.email.trim(),
        phone: userData.phone.trim(),
        password: userData.password,
        role: userData.userType,
      };

      if (userData.userType === "doctor") {
        body.hospitalId = userData.hospitalId;
        body.departmentName = userData.departmentName.trim();
        body.specialization = userData.specialization.trim();
      }

      if (userData.userType === "hospitalAdmin") {
        body.hospitalName = userData.hospitalName.trim();
        body.hospitalCity = userData.hospitalCity.trim();
        body.hospitalAddress = userData.hospitalAddress.trim();
        body.hospitalPhone = userData.hospitalPhone.trim();
      }

      const result = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(body),
      });

      if (result.token && result.user) {
        saveSession(result);
        navigate(dashboardForRole(result.user.role));
      } else {
        setNotice(
          result.message ||
            "Registration submitted. Please wait for admin approval."
        );

        setUserData(initialData);
      }
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  const isHospital = userData.userType === "hospitalAdmin";
  const isDoctor = userData.userType === "doctor";

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

        <div className="bg-[#102B46] text-white p-10 md:p-14 flex flex-col justify-center">
          <div className="bg-teal-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-8">
            <FaHospital className="text-3xl" />
          </div>

          <h1 className="text-4xl font-bold leading-tight">
            Join Queue
            <span className="text-teal-400">Less</span>
          </h1>

          <p className="text-slate-300 mt-5 leading-8">
            Create your account and experience convenient
            token booking, queue tracking and patient assistance.
          </p>

          <div className="mt-10 bg-white/10 rounded-2xl p-6">
            <h3 className="font-bold text-lg">
              A smarter way to visit hospitals.
            </h3>

            <p className="text-slate-300 text-sm mt-2">
              Spend less time waiting and more time focusing
              on your health.
            </p>
          </div>
        </div>

        <div className="p-8 md:p-12">
          <h2 className="text-3xl font-bold text-[#102B46]">
            Create Account
          </h2>

          <p className="text-slate-500 mt-2 mb-7">
            Fill in your details to get started.
          </p>

          <form onSubmit={handleRegister} className="space-y-4">

            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {notice && (
              <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                {notice}
              </p>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Full Name
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <FaUser className="text-teal-600" />

                <input
                  type="text"
                  name="fullName"
                  value={userData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full p-3 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <FaEnvelope className="text-teal-600" />

                <input
                  type="email"
                  name="email"
                  value={userData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full p-3 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Phone Number
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <FaPhone className="text-teal-600" />

                <input
                  type="tel"
                  name="phone"
                  value={userData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className="w-full p-3 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select User Type
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <FaUsers className="text-teal-600" />

                <select
                  name="userType"
                  value={userData.userType}
                  onChange={handleChange}
                  className="w-full p-3 outline-none bg-white"
                  required
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="hospitalAdmin">Hospital</option>
                </select>
              </div>
            </div>

            {isHospital && (
              <div className="space-y-4 rounded-xl bg-slate-50 p-4">
                <h3 className="font-bold text-[#102B46]">
                  Hospital Details
                </h3>

                <input
                  type="text"
                  name="hospitalName"
                  value={userData.hospitalName}
                  onChange={handleChange}
                  placeholder="Hospital name"
                  className="w-full rounded-xl border border-slate-200 p-3"
                  required
                />

                <input
                  type="text"
                  name="hospitalCity"
                  value={userData.hospitalCity}
                  onChange={handleChange}
                  placeholder="City"
                  className="w-full rounded-xl border border-slate-200 p-3"
                  required
                />

                <div className="flex items-center border border-slate-200 rounded-xl px-3">
                  <FaLocationDot className="text-teal-600" />

                  <input
                    type="text"
                    name="hospitalAddress"
                    value={userData.hospitalAddress}
                    onChange={handleChange}
                    placeholder="Hospital address"
                    className="w-full p-3 outline-none"
                  />
                </div>

                <input
                  type="tel"
                  name="hospitalPhone"
                  value={userData.hospitalPhone}
                  onChange={handleChange}
                  placeholder="Hospital contact number"
                  className="w-full rounded-xl border border-slate-200 p-3"
                />

                <p className="text-sm text-amber-700">
                  Your hospital registration will be sent to the
                  main admin for approval.
                </p>
              </div>
            )}

            {isDoctor && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Select Hospital
                  </label>

                  <select
                    name="hospitalId"
                    value={userData.hospitalId}
                    onChange={handleChange}
                    required
                    disabled={loadingHospitals || hospitals.length === 0}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3"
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
                        {hospital.name} - {hospital.city}
                      </option>
                    ))}
                  </select>

                  {hospitals.length === 0 && !loadingHospitals && (
                    <p className="text-sm text-red-500 mt-2">
                      No hospitals available.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Department
                  </label>

                  <input
                    type="text"
                    name="departmentName"
                    value={userData.departmentName}
                    onChange={handleChange}
                    placeholder="Enter your department"
                    className="w-full rounded-xl border border-slate-200 p-3"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Specialization
                  </label>

                  <input
                    type="text"
                    name="specialization"
                    value={userData.specialization}
                    onChange={handleChange}
                    placeholder="e.g. Cardiologist"
                    className="w-full rounded-xl border border-slate-200 p-3"
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Password
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <FaLock className="text-teal-600" />

                <input
                  type="password"
                  name="password"
                  value={userData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  className="w-full p-3 outline-none"
                  minLength="8"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Confirm Password
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <FaLock className="text-teal-600" />

                <input
                  type="password"
                  name="confirmPassword"
                  value={userData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className="w-full p-3 outline-none"
                  minLength="8"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white p-4 rounded-xl font-semibold"
            >
              {busy ? "Submitting..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?

            <Link
              to="/login"
              className="text-teal-600 font-bold ml-1"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
