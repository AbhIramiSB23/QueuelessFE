import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaRobot,
  FaUser,
  FaPaperPlane,
  FaCircleQuestion,
  FaTrashCan,
  FaArrowRight,
} from "react-icons/fa6";
import Footer from "../Components/Footer";
import Header from "../Components/Header";

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "assistant",
    text: "Hello! Welcome to QueueLess. I can guide you through this website: account registration and login, appointment booking, token confirmation, live queue tracking, patient dashboards, and hospital or doctor workflows.",
  },
];

const QUICK_REPLIES = [
  "How do I book a token?",
  "How do I track my queue?",
  "What is my patient dashboard?",
  "Which account type should I choose?",
  "What documents should I bring?",
];

const getAssistantReply = (message) => {
  const text = message.toLowerCase();

  if (text.includes("register") || text.includes("sign up") || text.includes("create account") || text.includes("account type")) {
    return {
      text: "QueueLess registration supports Patient, Doctor, and Hospital accounts. Patients can book and track appointments. Doctors register to serve an approved hospital and department. Hospital accounts submit hospital details for main-admin approval. Your password must contain at least 8 characters.",
      action: { label: "Create an account", route: "/register" },
    };
  }

  if (text.includes("login") || text.includes("sign in") || text.includes("password") || text.includes("forgot")) {
    return {
      text: "Use the Login page with your registered email and password. QueueLess sends you to the dashboard for your account role: patient, doctor, hospital admin, or main admin. If login fails, confirm that your account is approved and that the backend server is running.",
      action: { label: "Open login", route: "/login" },
    };
  }

  if (text.includes("book") || text.includes("appointment") || text.includes("token") || text.includes("booking")) {
    return {
      text: "On the Booking page, select an active hospital, choose or type a department, optionally select a preferred doctor, choose a date that is today or later, and add any notes. Then click Book Token. This creates an online appointment and opens the token confirmation page.",
      action: { label: "Go to booking", route: "/booking" },
    };
  }

  if (text.includes("doctor") || text.includes("specialist") || text.includes("department")) {
    return {
      text: "First choose a hospital, then choose or enter a department. The doctor list is loaded only for that hospital and department, and selecting a doctor is optional. Doctor registration also requires a hospital, department, and specialization.",
      action: { label: "Choose a doctor", route: "/booking" },
    };
  }

  if (text.includes("queue") || text.includes("waiting") || text.includes("position") || text.includes("track") || text.includes("estimated wait")) {
    return {
      text: "Queue Tracking shows your token, hospital, department, queue status, number of people ahead, total waiting patients, and estimated waiting time. It refreshes automatically every 30 seconds. If no booking is remembered, start by booking an appointment.",
      action: { label: "Track my queue", route: "/queue-tracking" },
    };
  }

  if (text.includes("people ahead") || text.includes("status") || text.includes("waiting") || text.includes("consulting") || text.includes("completed")) {
    return {
      text: "QueueLess uses these appointment stages: waiting means you are in the queue, consulting means a consultation is currently in progress, and completed means the visit is finished. The people-ahead count and estimated wait are calculated for the same appointment queue.",
      action: { label: "View live queue", route: "/queue-tracking" },
    };
  }

  if (text.includes("dashboard") || text.includes("appointment list") || text.includes("my booking") || text.includes("my appointment")) {
    return {
      text: "The Patient Dashboard lists all of your appointments, your current active token, the hospital and department, date, status, and a Track action. It also shows total tokens and active appointments. Use the Book Appointment button to create another booking.",
      action: { label: "Open patient dashboard", route: "/patient-dashboard" },
    };
  }

  if (text.includes("walk") || text.includes("walk-in") || text.includes("reception")) {
    return {
      text: "Walk-in registration is available to the appropriate hospital staff account. They enter the patient's name and optional phone number, department, doctor, and visit notes. The walk-in patient joins the same department queue as an online appointment.",
      action: { label: "Open queue management", route: "/queue-management" },
    };
  }

  if (text.includes("hospital admin") || text.includes("hospital dashboard") || text.includes("hospital management")) {
    return {
      text: "Hospital and doctor accounts use the hospital dashboard area. Hospital admins can manage departments, doctors, patients, queues, and walk-in registrations according to the tools available to their account.",
      action: { label: "Open hospital dashboard", route: "/hospital-dashboard" },
    };
  }

  if (text.includes("admin") && !text.includes("hospital")) {
    return {
      text: "The main admin area is for the platform administrator. It is separate from the patient dashboard and hospital management area.",
      action: { label: "Open admin area", route: "/admin" },
    };
  }

  if (text.includes("cancel") || text.includes("reschedule") || text.includes("change appointment")) {
    return {
      text: "Open your Patient Dashboard and review the appointment list. Booking or queue actions are available there and on the queue page. If cancel or reschedule controls are not shown, contact the hospital desk or staff because the current appointment pages do not expose a chatbot-only cancellation action.",
      action: { label: "Open patient dashboard", route: "/patient-dashboard" },
    };
  }

  if (text.includes("online") && text.includes("walk")) {
    return {
      text: "Online appointments are created from the Booking page by a patient. Walk-in appointments are issued by hospital staff through Register Walk-in. Both receive a queue token and share the hospital's department queue.",
    };
  }

  if (text.includes("document") || text.includes("bring") || text.includes("id")) {
    return {
      text: "For your QueueLess visit, bring a valid photo ID, your token number or appointment confirmation, and relevant medical records or prescriptions. Requirements can vary by hospital, so the hospital may request additional documents.",
    };
  }

  if (text.includes("cost") || text.includes("fee") || text.includes("payment") || text.includes("free")) {
    return {
      text: "QueueLess itself focuses on token booking and queue tracking. This website does not describe or collect hospital consultation fees in the booking flow. Contact the selected hospital for consultation and payment details.",
    };
  }

  if (text.includes("emergency") || text.includes("severe") || text.includes("chest pain") || text.includes("urgent")) {
    return {
      text: "If you have severe symptoms or a medical emergency, contact emergency services or go to the nearest emergency department immediately. Do not wait for a queue token or rely on this assistant for emergency medical care.",
    };
  }

  if (text.includes("backend") || text.includes("server") || text.includes("cannot connect") || text.includes("not loading") || text.includes("error")) {
    return {
      text: "This front end connects to the API at VITE_API_URL, or localhost port 3000 by default. If hospitals, departments, login, or queue details do not load, confirm that the backend server is running and reachable.",
    };
  }

  if (text.includes("feature") || text.includes("website") || text.includes("what can") || text.includes("service")) {
    return {
      text: "QueueLess provides online token booking, department and doctor selection, live queue tracking, estimated waiting time, patient appointment history, role-based dashboards, doctor and hospital management tools, and walk-in token registration.",
      action: { label: "Visit home page", route: "/" },
    };
  }

  if (text.includes("hello") || text.includes("hi") || text.includes("hey") || text.includes("help")) {
    return {
      text: "Hi! Ask me how to register, log in, book an appointment, choose a doctor or department, understand a queue status, use the patient dashboard, or navigate the hospital and admin areas.",
    };
  }

  if (text.includes("thank")) {
    return {
      text: "You're welcome! You can ask me another question whenever you need help.",
    };
  }

  return {
    text: "I can explain QueueLess topics such as patient registration, login roles, booking a token, choosing a hospital or doctor, tracking a queue, reading queue statuses, using the patient dashboard, walk-in registration, hospital workflows, and emergency guidance. Please ask a specific question.",
  };
};

const Chatbot = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimeoutRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (replyTimeoutRef.current) {
        window.clearTimeout(replyTimeoutRef.current);
      }
    };
  }, []);

  const sendMessage = (text) => {
    const cleanText = text.trim();
    if (!cleanText || isTyping) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: cleanText,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsTyping(true);

    replyTimeoutRef.current = window.setTimeout(() => {
      const reply = getAssistantReply(cleanText);
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          sender: "assistant",
          text: reply.text,
          action: reply.action,
        },
      ]);
      setIsTyping(false);
      inputRef.current?.focus();
    }, 650);
  };

  const clearConversation = () => {
    if (replyTimeoutRef.current) {
      window.clearTimeout(replyTimeoutRef.current);
      replyTimeoutRef.current = null;
    }
    setIsTyping(false);
    setMessages(INITIAL_MESSAGES);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <>
      <Header />

      <main className="min-h-screen bg-slate-100 p-5 md:p-10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-7">
            <p className="font-semibold text-teal-600">PATIENT SUPPORT</p>
            <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
              AI Patient Assistant
            </h1>
            <p className="mt-2 text-slate-500">
              Get quick help with appointments and queue services.
            </p>
          </div>

          <section className="overflow-hidden rounded-3xl bg-white shadow-lg" aria-label="Chat with QueueLess Assistant">
            <div className="flex items-center justify-between bg-[#102B46] p-5 text-white md:p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-teal-500 p-4">
                  <FaRobot className="text-2xl" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">QueueLess Assistant</h2>
                  <p className="text-sm text-teal-300">Online · typically replies instantly</p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearConversation}
                className="flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-200 transition hover:border-teal-400 hover:text-teal-300"
                aria-label="Clear conversation"
              >
                <FaTrashCan />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>

            <div
              className="h-[430px] space-y-5 overflow-y-auto bg-slate-50 p-5 md:p-8"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-end gap-3 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.sender === "assistant" && (
                    <div className="h-fit rounded-xl bg-teal-100 p-3 text-teal-700">
                      <FaRobot />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl p-4 shadow-sm md:max-w-md ${
                      message.sender === "user"
                        ? "rounded-br-md bg-teal-600 text-white"
                        : "rounded-bl-md bg-white text-slate-700"
                    }`}
                  >
                    <p className="text-sm leading-6">{message.text}</p>
                    {message.action && (
                      <button
                        type="button"
                        onClick={() => navigate(message.action.route)}
                        className="mt-3 flex items-center gap-2 rounded-lg bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-100"
                      >
                        {message.action.label}
                        <FaArrowRight className="text-xs" />
                      </button>
                    )}
                  </div>
                  {message.sender === "user" && (
                    <div className="h-fit rounded-xl bg-slate-200 p-3 text-slate-600">
                      <FaUser />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-end gap-3">
                  <div className="h-fit rounded-xl bg-teal-100 p-3 text-teal-700">
                    <FaRobot />
                  </div>
                  <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-5 py-4 shadow-sm" aria-label="Assistant is typing">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-teal-500" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-teal-500 [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-teal-500 [animation-delay:300ms]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-4 md:px-8">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => sendMessage(reply)}
                    className="rounded-full border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 transition hover:border-teal-400 hover:bg-teal-100"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-3 border-t p-5"
            >
              <label htmlFor="chat-message" className="sr-only">
                Message QueueLess Assistant
              </label>
              <div className="relative flex-1">
                <FaCircleQuestion className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={inputRef}
                  id="chat-message"
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about booking, queues, or visits..."
                  maxLength={500}
                  className="w-full rounded-xl border border-slate-200 py-4 pl-11 pr-4 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="flex min-w-14 items-center justify-center rounded-xl bg-teal-600 p-4 text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                aria-label="Send message"
              >
                <FaPaperPlane />
              </button>
            </form>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Chatbot;
