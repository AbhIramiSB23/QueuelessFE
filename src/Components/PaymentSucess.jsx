
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  api,
  rememberAppointment,
} from "../services/api";

function PaymentSuccess() {
  const navigate = useNavigate();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState(
    "Please wait while we verify your payment..."
  );
  const [appointment, setAppointment] = useState(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const sessionId = params.get("session_id");

        if (!sessionId) {
          throw new Error("Stripe session ID is missing.");
        }

        const data = await api("/appointments/verify-payment", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });

        if (!data.success || !data.appointment) {
          throw new Error(data.message || "Payment verification failed.");
        }

        rememberAppointment(data.appointment._id);

        setAppointment(data.appointment);
        setStatus("success");
        setMessage("Your appointment is confirmed!");

      } catch (error) {
        setStatus("error");
        setMessage(error.message);
      }
    };

    verifyPayment();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">

        {status === "verifying" && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-5" />
            <h2 className="text-xl font-bold">Verifying Payment</h2>
            <p className="text-gray-500 mt-3">{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="text-5xl text-green-500 mb-4">✓</div>
            <h2 className="text-2xl font-bold text-green-600">
              Payment Successful!
            </h2>
            <p className="text-gray-600 mt-3">{message}</p>

            {appointment && (
              <div className="bg-gray-50 rounded-xl p-4 mt-5 text-left">
                <p className="text-sm text-gray-500">Consultation Fee</p>
                <p className="font-bold">₹{appointment.consultationFee}</p>

                {appointment.token && (
                  <>
                    <p className="text-sm text-gray-500 mt-3">
                      Queue Token
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      {appointment.token}
                    </p>
                  </>
                )}
              </div>
            )}

            <button
              onClick={() => navigate("/book-token")}
              className="w-full bg-blue-600 text-white rounded-lg py-3 mt-6"
            >
              View Appointment
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="text-5xl text-red-500 mb-4">✕</div>
            <h2 className="text-2xl font-bold text-red-600">
              Verification Failed
            </h2>
            <p className="text-gray-600 mt-3">{message}</p>

            <button
              onClick={() => navigate("/patient-dashboard")}
              className="w-full bg-blue-600 text-white rounded-lg py-3 mt-6"
            >
              Back to Dashboard
            </button>
          </>
        )}

      </div>
    </div>
  );
}

export default PaymentSuccess;
