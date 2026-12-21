const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

// SAVE LOGIN SESSION
export function saveSession({ token, user }) {
  if (!token || !user) {
    throw new Error("Invalid login response.");
  }

  localStorage.setItem("queuelessToken", token);
  localStorage.setItem("queuelessUser", JSON.stringify(user));
}

// CLEAR SESSION
export function clearSession() {
  localStorage.removeItem("queuelessToken");
  localStorage.removeItem("queuelessUser");
  sessionStorage.removeItem("queuelessAppointmentId");
}

// GET LOGGED-IN USER
export function getSessionUser() {
  try {
    return JSON.parse(
      localStorage.getItem("queuelessUser") || "null"
    );
  } catch {
    clearSession();
    return null;
  }
}

// GET TOKEN
export function getToken() {
  return localStorage.getItem("queuelessToken");
}

// SAVE APPOINTMENT ID
export function rememberAppointment(appointmentId) {
  if (appointmentId) {
    sessionStorage.setItem(
      "queuelessAppointmentId",
      appointmentId
    );
  }
}

// GET APPOINTMENT ID
export function getRememberedAppointment() {
  return sessionStorage.getItem("queuelessAppointmentId");
}

// API FUNCTION
export async function api(path, options = {}) {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Cannot connect to backend. Please start your backend server."
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      clearSession();
    }

    throw new Error(
      result.message || `Request failed (${response.status}).`
    );
  }

  return result;
}

// ROLE BASED DASHBOARD
export function dashboardForRole(role) {
  if (role === "admin") {
    return "/admin";
  }

  if (role === "hospitalAdmin" || role === "doctor") {
    return "/hospital-dashboard";
  }

  if (role === "patient") {
    return "/patient-dashboard";
  }

  return "/";
}