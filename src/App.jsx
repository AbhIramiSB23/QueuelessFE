import {
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import RegisterWalkin from "./Components/RegisterWalkin";

import Hospitaldashboard from "./Hospital dashboard/Hospitadashboard";
import DoctorManagement from "./Hospital dashboard/DoctorManagement";
import PatientManagement from "./Hospital dashboard/PatientManagement";
import QueueManagement from "./Hospital dashboard/QueueManagement";
import Department from "./Hospital dashboard/Department";

import Admin from "./Pages/Admin ";
import BookToken from "./Pages/BookToken ";
import Booking from "./Pages/Booking";
import Chatbot from "./Pages/Chatbot";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import PatientDashboard from "./Pages/PatientDashboard";
import QueueTracking from "./Pages/QueueTracking";
import Register from "./Pages/Register";
import PaymentSuccess from "./Components/PaymentSucess";
import {
  getSessionUser,
} from "./services/api";

// CHECK LOGIN AND ROLE
function RequireRoles({ roles }) {
  const user = getSessionUser();

  const token = localStorage.getItem("queuelessToken");

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const destinations = {
      admin: "/admin",
      hospitalAdmin: "/hospital-dashboard",
      doctor: "/hospital-dashboard",
      patient: "/patient-dashboard",
    };

    return (
      <Navigate
        to={destinations[user.role] || "/"}
        replace
      />
    );
  }

  return <Outlet />;
}

function App() {
  return (
    <Routes>

      {/* PUBLIC PAGES */}
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/chatbot" element={<Chatbot />} />

      {/* PATIENT */}
      <Route element={<RequireRoles roles={["patient"]} />}>

        <Route
          path="/patient-dashboard"
          element={<PatientDashboard />}
        />

        <Route
          path="/booking"
          element={<Booking />}
        />

      </Route>

      {/* AUTHENTICATED USERS */}
      <Route element={<RequireRoles />}>

        <Route
          path="/book-token"
          element={<BookToken />}
        />

        <Route
          path="/queue-tracking"
          element={<QueueTracking />}
        />

      </Route>

      {/* HOSPITAL ADMIN */}
      <Route
        element={
          <RequireRoles roles={["hospitalAdmin"]} />
        }
      >

        <Route
          path="/register-walkin"
          element={<RegisterWalkin />}
        />

        <Route
          path="/patient-management"
          element={<PatientManagement />}
        />

        <Route
          path="/department"
          element={<Department />}
        />

      </Route>

      {/* HOSPITAL ADMIN AND DOCTOR */}
      <Route
        element={
          <RequireRoles
            roles={["hospitalAdmin", "doctor"]}
          />
        }
      >

        <Route
          path="/hospital-dashboard"
          element={<Hospitaldashboard />}
        />

        <Route
          path="/doctor-management"
          element={<DoctorManagement />}
        />

        <Route
          path="/queue-management"
          element={<QueueManagement />}
        />

      </Route>

      {/* ADMIN */}
      <Route
        element={<RequireRoles roles={["admin"]} />}
      >

        <Route
          path="/admin"
          element={<Admin />}
        />

      </Route>

      {/* INVALID ROUTE */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

      <Route
  path="/payment-success"
  element={<PaymentSuccess />}
/>

    </Routes>
  );
}

export default App;