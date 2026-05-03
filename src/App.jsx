import { io } from "socket.io-client";
import { useEffect } from "react";
import { useState } from "react";
import SmartHospitalDashboard from "./SmartHospitalDashboard";

const C = {
  bg: "#080f17",
  surface: "#0c1620",
  card: "#0e1c2a",
  border: "#102030",
  text: "#c8dce8",
  muted: "#8ab4cc",
  cyan: "#22d3ee",
  violet: "#818cf8",
  rose: "#fb7185",
  amber: "#fbbf24",
  emerald: "#34d399",
  orange: "#fb923c",
  red: "#f43f5e",
};

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${C.bg}; color: ${C.text}; font-family: 'Outfit', sans-serif; }
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: ${C.bg}; }
    ::-webkit-scrollbar-thumb { background: #102030; border-radius: 4px; }
    @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn { from{opacity:0} to{opacity:1} }
    .nav-btn:hover  { background: #ffffff0c !important; }
    .card-h:hover   { border-color: ${C.cyan}44 !important; transform: translateY(-2px); }
    .btn-h:hover    { opacity: .82; transform: translateY(-1px); }
    .filter-btn:hover { opacity: .85; }
  `}</style>
);
function Badge({ children, color = C.cyan }) {
  return (
    <span
      style={{
        fontFamily: "'DM Mono',monospace",
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: 1.2,
        textTransform: "uppercase",
        color,
        background: `${color}18`,
        border: `1px solid ${color}40`,
        borderRadius: 6,
        padding: "3px 9px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function Avatar({ name, size = 40 }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const palette = [C.cyan, C.violet, C.rose, C.emerald, C.amber, C.orange];
  const color = palette[name.charCodeAt(0) % palette.length];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `${color}1e`,
        border: `2px solid ${color}55`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Outfit',sans-serif",
        fontWeight: 800,
        fontSize: size * 0.34,
        color,
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

function StatusDot({ status }) {
  const map = {
    available: { color: C.emerald, label: "Available" },
    busy: { color: C.amber, label: "Busy" },
    "on-leave": { color: C.muted, label: "On Leave" },
    occupied: { color: C.red, label: "Occupied" },
    free: { color: C.emerald, label: "Free" },
    reserved: { color: C.amber, label: "Reserved" },
    confirmed: { color: C.emerald, label: "Confirmed" },
    pending: { color: C.amber, label: "Pending" },
    cancelled: { color: C.red, label: "Cancelled" },
    admitted: { color: C.cyan, label: "Admitted" },
    discharged: { color: C.muted, label: "Discharged" },
    critical: { color: C.red, label: "Critical" },
  };
  const s = map[status] || { color: C.muted, label: status };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontFamily: "'DM Mono',monospace",
        fontSize: 11,
        fontWeight: 700,
        color: s.color,
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: s.color,
          boxShadow: `0 0 6px ${s.color}`,
        }}
      />
      {s.label}
    </span>
  );
}

function Card({ children, style = {} }) {
  return (
    <div
      className="card-h"
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: "18px 20px",
        transition: "all .2s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ title, subtitle, accent = C.cyan }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 4,
        }}
      >
        <div
          style={{ width: 3, height: 20, borderRadius: 2, background: accent }}
        />
        <h2
          style={{
            fontFamily: "'Outfit',sans-serif",
            fontWeight: 800,
            fontSize: 20,
            color: C.text,
          }}
        >
          {title}
        </h2>
      </div>
      {subtitle && (
        <p
          style={{
            fontFamily: "'DM Mono',monospace",
            fontSize: 11,
            fontWeight: 600,
            color: C.muted,
            marginLeft: 13,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, color = C.cyan, delay = 0 }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderTop: `2px solid ${color}`,
        borderRadius: 12,
        padding: "18px 20px",
        animation: `fadeUp .4s ease ${delay}ms both`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "'DM Mono',monospace",
              fontSize: 10,
              fontWeight: 700,
              color: C.muted,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            {label}
          </p>
          <p
            style={{
              fontFamily: "'Outfit',sans-serif",
              fontWeight: 800,
              fontSize: 30,
              color,
              lineHeight: 1,
            }}
          >
            {value}
          </p>
          {sub && (
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 600,
                color: C.muted,
                marginTop: 4,
              }}
            >
              {sub}
            </p>
          )}
        </div>
        <span style={{ fontSize: 26 }}>{icon}</span>
      </div>
    </div>
  );
}

function FilterBar({ options, active, setActive, color = C.cyan }) {
  return (
    <div
      style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}
    >
      {options.map((o) => (
        <button
          key={o}
          onClick={() => setActive(o)}
          className="filter-btn"
          style={{
            background: active === o ? `${color}20` : "none",
            border: `1px solid ${active === o ? color : C.border}`,
            borderRadius: 8,
            padding: "6px 14px",
            fontFamily: "'DM Mono',monospace",
            fontWeight: 700,
            fontSize: 11,
            color: active === o ? color : C.muted,
            cursor: "pointer",
            textTransform: "capitalize",
            letterSpacing: 1,
            transition: "all .2s",
          }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function InfoRow({ label, value, color = C.text }) {
  return (
    <div
      style={{ background: C.surface, borderRadius: 8, padding: "8px 10px" }}
    >
      <p
        style={{
          fontFamily: "'DM Mono',monospace",
          fontSize: 9,
          fontWeight: 700,
          color: C.muted,
          letterSpacing: 1.3,
          textTransform: "uppercase",
          marginBottom: 3,
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontFamily: "'Outfit',sans-serif",
          fontWeight: 700,
          fontSize: 13,
          color,
        }}
      >
        {value}
      </p>
    </div>
  );
}

const DOCTORS = [
  {
    id: 1,
    name: "Dr. Arjun Mehta",
    specialty: "Cardiologist",
    status: "available",
    patients: 8,
    room: "OPD-3",
    exp: "12 yrs",
    icon: "❤️",
  },
  {
    id: 2,
    name: "Dr. Priya Sharma",
    specialty: "Neurologist",
    status: "busy",
    patients: 5,
    room: "OPD-7",
    exp: "9 yrs",
    icon: "🧠",
  },
  {
    id: 3,
    name: "Dr. Rahul Kapoor",
    specialty: "Surgeon",
    status: "busy",
    patients: 3,
    room: "OT-1",
    exp: "15 yrs",
    icon: "🔬",
  },
  {
    id: 4,
    name: "Dr. Sneha Rao",
    specialty: "Pediatrician",
    status: "available",
    patients: 11,
    room: "OPD-2",
    exp: "7 yrs",
    icon: "👶",
  },
  {
    id: 5,
    name: "Dr. Vikram Singh",
    specialty: "Orthopedist",
    status: "on-leave",
    patients: 0,
    room: "—",
    exp: "10 yrs",
    icon: "🦴",
  },
  {
    id: 6,
    name: "Dr. Ananya Patel",
    specialty: "Dermatologist",
    status: "available",
    patients: 6,
    room: "OPD-5",
    exp: "6 yrs",
    icon: "🩺",
  },
  {
    id: 7,
    name: "Dr. Ravi Nair",
    specialty: "Pulmonologist",
    status: "busy",
    patients: 4,
    room: "ICU",
    exp: "13 yrs",
    icon: "🫁",
  },
  {
    id: 8,
    name: "Dr. Meera Joshi",
    specialty: "Gynecologist",
    status: "available",
    patients: 9,
    room: "OPD-4",
    exp: "11 yrs",
    icon: "🌸",
  },
];

const BEDS = [
  {
    id: "A-01",
    ward: "Ward A",
    patient: "Ramesh Kumar",
    age: 58,
    condition: "Stable",
    status: "occupied",
    doctor: "Dr. Arjun Mehta",
    admitted: "2026-03-01",
    diagnosis: "Hypertension",
  },
  {
    id: "A-02",
    ward: "Ward A",
    patient: "Sunita Devi",
    age: 45,
    condition: "Stable",
    status: "occupied",
    doctor: "Dr. Priya Sharma",
    admitted: "2026-03-03",
    diagnosis: "Migraine",
  },
  {
    id: "A-03",
    ward: "Ward A",
    patient: null,
    age: null,
    condition: null,
    status: "free",
    doctor: null,
    admitted: null,
    diagnosis: null,
  },
  {
    id: "A-04",
    ward: "Ward A",
    patient: "Ajay Verma",
    age: 62,
    condition: "Serious",
    status: "occupied",
    doctor: "Dr. Ravi Nair",
    admitted: "2026-03-05",
    diagnosis: "Pneumonia",
  },
  {
    id: "A-05",
    ward: "Ward A",
    patient: null,
    age: null,
    condition: null,
    status: "reserved",
    doctor: null,
    admitted: null,
    diagnosis: null,
  },
  {
    id: "B-01",
    ward: "Ward B",
    patient: "Lakshmi Bai",
    age: 37,
    condition: "Stable",
    status: "occupied",
    doctor: "Dr. Sneha Rao",
    admitted: "2026-03-04",
    diagnosis: "Appendicitis",
  },
  {
    id: "B-02",
    ward: "Ward B",
    patient: "Mohan Das",
    age: 71,
    condition: "Critical",
    status: "occupied",
    doctor: "Dr. Ravi Nair",
    admitted: "2026-03-02",
    diagnosis: "COPD",
  },
  {
    id: "B-03",
    ward: "Ward B",
    patient: null,
    age: null,
    condition: null,
    status: "free",
    doctor: null,
    admitted: null,
    diagnosis: null,
  },
  {
    id: "B-04",
    ward: "Ward B",
    patient: "Pooja Iyer",
    age: 29,
    condition: "Stable",
    status: "occupied",
    doctor: "Dr. Meera Joshi",
    admitted: "2026-03-06",
    diagnosis: "Post-surgery",
  },
  {
    id: "ICU-1",
    ward: "ICU",
    patient: "Gopal Shetty",
    age: 65,
    condition: "Critical",
    status: "occupied",
    doctor: "Dr. Rahul Kapoor",
    admitted: "2026-03-01",
    diagnosis: "Cardiac Arrest",
  },
  {
    id: "ICU-2",
    ward: "ICU",
    patient: "Nirmala Singh",
    age: 54,
    condition: "Serious",
    status: "occupied",
    doctor: "Dr. Arjun Mehta",
    admitted: "2026-03-03",
    diagnosis: "Heart Failure",
  },
  {
    id: "ICU-3",
    ward: "ICU",
    patient: null,
    age: null,
    condition: null,
    status: "free",
    doctor: null,
    admitted: null,
    diagnosis: null,
  },
];

const APPOINTMENTS = [
  {
    id: "APT-001",
    patient: "Kavitha Reddy",
    age: 34,
    doctor: "Dr. Arjun Mehta",
    specialty: "Cardiology",
    date: "2026-03-08",
    time: "09:00 AM",
    status: "confirmed",
    type: "Follow-up",
  },
  {
    id: "APT-002",
    patient: "Suresh Nair",
    age: 52,
    doctor: "Dr. Priya Sharma",
    specialty: "Neurology",
    date: "2026-03-08",
    time: "10:00 AM",
    status: "confirmed",
    type: "Consultation",
  },
  {
    id: "APT-003",
    patient: "Asha Menon",
    age: 28,
    doctor: "Dr. Sneha Rao",
    specialty: "Pediatrics",
    date: "2026-03-08",
    time: "10:30 AM",
    status: "pending",
    type: "New Visit",
  },
  {
    id: "APT-004",
    patient: "Dinesh Patil",
    age: 60,
    doctor: "Dr. Rahul Kapoor",
    specialty: "Surgery",
    date: "2026-03-08",
    time: "11:00 AM",
    status: "confirmed",
    type: "Pre-op",
  },
  {
    id: "APT-005",
    patient: "Rekha Gupta",
    age: 43,
    doctor: "Dr. Ananya Patel",
    specialty: "Dermatology",
    date: "2026-03-08",
    time: "11:30 AM",
    status: "cancelled",
    type: "Follow-up",
  },
  {
    id: "APT-006",
    patient: "Manoj Tiwari",
    age: 38,
    doctor: "Dr. Meera Joshi",
    specialty: "Gynecology",
    date: "2026-03-08",
    time: "12:00 PM",
    status: "confirmed",
    type: "Consultation",
  },
  {
    id: "APT-007",
    patient: "Farida Khan",
    age: 47,
    doctor: "Dr. Ravi Nair",
    specialty: "Pulmonology",
    date: "2026-03-08",
    time: "02:00 PM",
    status: "pending",
    type: "New Visit",
  },
  {
    id: "APT-008",
    patient: "Vijay Kumar",
    age: 55,
    doctor: "Dr. Arjun Mehta",
    specialty: "Cardiology",
    date: "2026-03-09",
    time: "09:30 AM",
    status: "confirmed",
    type: "ECG Review",
  },
  {
    id: "APT-009",
    patient: "Sarla Jain",
    age: 66,
    doctor: "Dr. Vikram Singh",
    specialty: "Orthopedics",
    date: "2026-03-09",
    time: "10:00 AM",
    status: "confirmed",
    type: "X-Ray Review",
  },
  {
    id: "APT-010",
    patient: "Ratan Choudhary",
    age: 31,
    doctor: "Dr. Sneha Rao",
    specialty: "Pediatrics",
    date: "2026-03-09",
    time: "11:00 AM",
    status: "pending",
    type: "Vaccination",
  },
];

const PATIENTS = [
  {
    id: "P-001",
    name: "Ramesh Kumar",
    age: 58,
    blood: "B+",
    ward: "Ward A",
    bed: "A-01",
    doctor: "Dr. Arjun Mehta",
    admitted: "2026-03-01",
    status: "admitted",
    diagnosis: "Hypertension",
  },
  {
    id: "P-002",
    name: "Sunita Devi",
    age: 45,
    blood: "O+",
    ward: "Ward A",
    bed: "A-02",
    doctor: "Dr. Priya Sharma",
    admitted: "2026-03-03",
    status: "admitted",
    diagnosis: "Migraine",
  },
  {
    id: "P-003",
    name: "Ajay Verma",
    age: 62,
    blood: "A-",
    ward: "Ward A",
    bed: "A-04",
    doctor: "Dr. Ravi Nair",
    admitted: "2026-03-05",
    status: "critical",
    diagnosis: "Pneumonia",
  },
  {
    id: "P-004",
    name: "Lakshmi Bai",
    age: 37,
    blood: "AB+",
    ward: "Ward B",
    bed: "B-01",
    doctor: "Dr. Sneha Rao",
    admitted: "2026-03-04",
    status: "admitted",
    diagnosis: "Appendicitis",
  },
  {
    id: "P-005",
    name: "Mohan Das",
    age: 71,
    blood: "O-",
    ward: "Ward B",
    bed: "B-02",
    doctor: "Dr. Ravi Nair",
    admitted: "2026-03-02",
    status: "critical",
    diagnosis: "COPD",
  },
  {
    id: "P-006",
    name: "Pooja Iyer",
    age: 29,
    blood: "A+",
    ward: "Ward B",
    bed: "B-04",
    doctor: "Dr. Meera Joshi",
    admitted: "2026-03-06",
    status: "admitted",
    diagnosis: "Post-surgery",
  },
  {
    id: "P-007",
    name: "Gopal Shetty",
    age: 65,
    blood: "B-",
    ward: "ICU",
    bed: "ICU-1",
    doctor: "Dr. Rahul Kapoor",
    admitted: "2026-03-01",
    status: "critical",
    diagnosis: "Cardiac Arrest",
  },
  {
    id: "P-008",
    name: "Nirmala Singh",
    age: 54,
    blood: "O+",
    ward: "ICU",
    bed: "ICU-2",
    doctor: "Dr. Arjun Mehta",
    admitted: "2026-03-03",
    status: "critical",
    diagnosis: "Heart Failure",
  },
  {
    id: "P-009",
    name: "Kavitha Reddy",
    age: 34,
    blood: "A+",
    ward: "OPD",
    bed: "—",
    doctor: "Dr. Arjun Mehta",
    admitted: "2026-03-08",
    status: "discharged",
    diagnosis: "Hypertension",
  },
  {
    id: "P-010",
    name: "Ratan Choudhary",
    age: 31,
    blood: "B+",
    ward: "OPD",
    bed: "—",
    doctor: "Dr. Sneha Rao",
    admitted: "2026-03-07",
    status: "discharged",
    diagnosis: "Flu",
  },
];
const NAV = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "dashboard", label: "IoT Dashboard", icon: "📡" },
  { id: "doctors", label: "Doctors", icon: "👨‍⚕️" },
  { id: "beds", label: "Bed Status", icon: "🛏️" },
  { id: "appointments", label: "Appointments", icon: "📅" },
  { id: "patients", label: "Patients", icon: "🧑‍⚕️" },
  { id: "attendance", label: "Attendance", icon: "📸" },
  { id: "security", label: "Security", icon: "🎥" },
];

function Navbar({ page, setPage }) {
  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "#070e16ee",
        backdropFilter: "blur(14px)",
        borderBottom: `1px solid ${C.border}`,
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 58,
          gap: 10,
        }}
      >
        {/* Logo */}
        <button
          onClick={() => setPage("home")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 22 }}>🏨</span>
          <div style={{ textAlign: "left" }}>
            <p
              style={{
                fontFamily: "'Outfit',sans-serif",
                fontWeight: 800,
                fontSize: 14,
                letterSpacing: 0.5,
                background: `linear-gradient(90deg,${C.cyan},${C.violet})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SmartHospital
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 9,
                fontWeight: 600,
                color: C.muted,
                letterSpacing: 1,
              }}
            >
              IoT Management System
            </p>
          </div>
        </button>

        {/* Links */}
        <div style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className="nav-btn"
              style={{
                background: page === item.id ? `${C.cyan}18` : "none",
                border: `1px solid ${page === item.id ? C.cyan + "44" : "transparent"}`,
                borderRadius: 8,
                padding: "6px 11px",
                fontFamily: "'Outfit',sans-serif",
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
                color: page === item.id ? C.cyan : C.muted,
                display: "flex",
                alignItems: "center",
                gap: 5,
                transition: "all .2s",
              }}
            >
              <span style={{ fontSize: 13 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

function HomePage({ setPage }) {
  const features = [
    {
      icon: "📡",
      title: "IoT Dashboard",
      desc: "Live sensor streams — temperature, smoke, flame, humidity from all 4 nodes via Socket.IO.",
      page: "dashboard",
      color: C.cyan,
    },
    {
      icon: "👨‍⚕️",
      title: "Doctors",
      desc: "Staff directory with specialty, current status, patient count and room assignment.",
      page: "doctors",
      color: C.violet,
    },
    {
      icon: "🛏️",
      title: "Bed Management",
      desc: "Real-time occupancy across Ward A, B, and ICU. Free, occupied and reserved at a glance.",
      page: "beds",
      color: C.orange,
    },
    {
      icon: "📅",
      title: "Appointments",
      desc: "Scheduled consultations with confirmed, pending and cancelled status across all specialties.",
      page: "appointments",
      color: C.rose,
    },
    {
      icon: "🧑‍⚕️",
      title: "Patient Records",
      desc: "Full patient directory with ward, bed, doctor, diagnosis and admission details.",
      page: "patients",
      color: C.emerald,
    },
  ];

  const nodes = [
    {
      icon: "🏥",
      label: "Patient Room",
      sub: "Arduino / ESP32",
      color: C.cyan,
      tag: "NODE A",
    },
    {
      icon: "📷",
      label: "Security",
      sub: "Raspberry Pi",
      color: C.violet,
      tag: "NODE B",
    },
    {
      icon: "🖥️",
      label: "Front Desk",
      sub: "Raspberry Pi",
      color: C.rose,
      tag: "NODE C",
    },
    {
      icon: "🛏️",
      label: "Ward",
      sub: "Raspberry Pi",
      color: C.orange,
      tag: "NODE D",
    },
  ];

  const stats = [
    {
      icon: "👨‍⚕️",
      label: "Doctors",
      value: "8",
      sub: "5 available today",
      color: C.violet,
    },
    {
      icon: "🛏️",
      label: "Total Beds",
      value: "12",
      sub: "8 occupied, 3 free",
      color: C.orange,
    },
    {
      icon: "📅",
      label: "Appointments",
      value: "10",
      sub: "Today's schedule",
      color: C.rose,
    },
    {
      icon: "🧑‍⚕️",
      label: "Patients",
      value: "10",
      sub: "4 critical, 4 admitted",
      color: C.emerald,
    },
  ];

  const tech = [
    "ESP32",
    "Arduino",
    "Raspberry Pi",
    "DHT22",
    "MQ-2",
    "LDR",
    "Pi Camera",
    "Node.js",
    "Express",
    "Socket.IO",
    "React",
    "Recharts",
    "Apache",
    "GSM Module",
    "Wi-Fi",
    "Zigbee",
  ];

  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "44px 20px 70px" }}
    >
      {/* ── Hero ── */}
      <div
        style={{
          textAlign: "center",
          marginBottom: 56,
          animation: "fadeUp .6s ease both",
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <Badge color={C.cyan}>
            IoT-Powered · Cloud-Connected · Real-time
          </Badge>
        </div>
        <h1
          style={{
            fontFamily: "'Outfit',sans-serif",
            fontWeight: 800,
            fontSize: "clamp(26px,5vw,50px)",
            lineHeight: 1.12,
            marginBottom: 18,
          }}
        >
          <span
            style={{
              background: `linear-gradient(135deg,${C.cyan},${C.violet},${C.rose})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Multi-Node Smart
          </span>
          <br />
          <span style={{ color: C.text }}>Hospital Management System</span>
        </h1>
        <p
          style={{
            fontFamily: "'DM Mono',monospace",
            fontSize: 13,
            fontWeight: 600,
            color: C.muted,
            maxWidth: 580,
            margin: "0 auto 30px",
            lineHeight: 1.8,
          }}
        >
          An IoT-enabled hospital management system with distributed sensor
          nodes, real-time cloud monitoring, automated emergency alerts, and a
          centralised dashboard for administrators.
        </p>
        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => setPage("dashboard")}
            className="btn-h"
            style={{
              background: `linear-gradient(135deg,${C.cyan},${C.violet})`,
              border: "none",
              borderRadius: 10,
              padding: "12px 26px",
              fontFamily: "'Outfit',sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: "#fff",
              cursor: "pointer",
              transition: "all .2s",
            }}
          >
            📡 Open IoT Dashboard
          </button>
          <button
            onClick={() => setPage("patients")}
            className="btn-h"
            style={{
              background: "none",
              border: `1px solid ${C.border}`,
              borderRadius: 10,
              padding: "12px 26px",
              fontFamily: "'Outfit',sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: C.muted,
              cursor: "pointer",
              transition: "all .2s",
            }}
          >
            🧑‍⚕️ View Patients
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
          gap: 14,
          marginBottom: 52,
        }}
      >
        {stats.map((s, i) => (
          <StatCard key={i} {...s} delay={i * 80} />
        ))}
      </div>

      {/* ── Architecture ── */}
      <div style={{ marginBottom: 52 }}>
        <SectionTitle
          title="System Architecture"
          subtitle="Four distributed nodes connected to a central cloud server"
          accent={C.violet}
        />
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 14,
            padding: 24,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
              gap: 12,
              marginBottom: 18,
            }}
          >
            {nodes.map((n, i) => (
              <div
                key={i}
                style={{
                  background: C.surface,
                  border: `1px solid ${n.color}28`,
                  borderTop: `2px solid ${n.color}`,
                  borderRadius: 10,
                  padding: "16px 12px",
                  textAlign: "center",
                  animation: `fadeUp .4s ease ${i * 90}ms both`,
                }}
              >
                <span
                  style={{ fontSize: 26, display: "block", marginBottom: 8 }}
                >
                  {n.icon}
                </span>
                <p
                  style={{
                    fontFamily: "'Outfit',sans-serif",
                    fontWeight: 700,
                    fontSize: 13,
                    color: n.color,
                    marginBottom: 3,
                  }}
                >
                  {n.label}
                </p>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 10,
                    fontWeight: 600,
                    color: C.muted,
                    marginBottom: 8,
                  }}
                >
                  {n.sub}
                </p>
                <Badge color={n.color}>{n.tag}</Badge>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <span
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 600,
                color: C.muted,
              }}
            >
              ↕ Wi-Fi (ESP32/ESP8266) · Zigbee
            </span>
          </div>
          <div
            style={{
              background: `linear-gradient(135deg,${C.cyan}10,${C.violet}10)`,
              border: `1px solid ${C.cyan}28`,
              borderRadius: 10,
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 26 }}>☁️</span>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontFamily: "'Outfit',sans-serif",
                  fontWeight: 800,
                  fontSize: 14,
                  color: C.cyan,
                  marginBottom: 4,
                }}
              >
                Centralized Cloud Server
              </p>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 11,
                  fontWeight: 600,
                  color: C.muted,
                }}
              >
                Apache Web Server · Socket.IO · GSM Alerts · Real-time Dashboard
                · Alarm System
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                "Store Data",
                "Process Alerts",
                "Send SMS",
                "Remote Access",
              ].map((t) => (
                <Badge key={t} color={C.cyan}>
                  {t}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Feature cards ── */}
      <div style={{ marginBottom: 52 }}>
        <SectionTitle
          title="Pages & Features"
          subtitle="Navigate to each section using the top menu"
          accent={C.rose}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
            gap: 14,
          }}
        >
          {features.map((f, i) => (
            <button
              key={i}
              onClick={() => setPage(f.page)}
              className="card-h"
              style={{
                background: C.card,
                border: `1px solid ${C.border}`,
                borderLeft: `3px solid ${f.color}`,
                borderRadius: 12,
                padding: "20px",
                cursor: "pointer",
                textAlign: "left",
                animation: `fadeUp .4s ease ${i * 70}ms both`,
                transition: "all .2s",
              }}
            >
              <span
                style={{ fontSize: 24, display: "block", marginBottom: 10 }}
              >
                {f.icon}
              </span>
              <p
                style={{
                  fontFamily: "'Outfit',sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  color: f.color,
                  marginBottom: 6,
                }}
              >
                {f.title}
              </p>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 11,
                  fontWeight: 600,
                  color: C.muted,
                  lineHeight: 1.65,
                }}
              >
                {f.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* ── Tech stack ── */}
      <div>
        <SectionTitle title="Tech Stack" accent={C.amber} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {tech.map((t, i) => (
            <Badge
              key={i}
              color={[C.cyan, C.violet, C.rose, C.amber, C.emerald][i % 5]}
            >
              {t}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

function DoctorsPage() {
  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 20px 60px" }}
    >
      <SectionTitle
        title="Doctors"
        subtitle="Staff directory and live availability"
        accent={C.violet}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))",
          gap: 14,
        }}
      >
        {DOCTORS.map((doc, i) => (
          <Card
            key={doc.id}
            style={{ animation: `fadeUp .4s ease ${i * 55}ms both` }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 14,
              }}
            >
              <Avatar name={doc.name} size={44} />
              <div style={{ flex: 1 }}>
                <p
                  style={{
                    fontFamily: "'Outfit',sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    color: C.text,
                    marginBottom: 2,
                  }}
                >
                  {doc.name}
                </p>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 11,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  {doc.icon} {doc.specialty}
                </p>
              </div>
              <StatusDot status={doc.status} />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
              }}
            >
              <InfoRow label="Patients" value={doc.patients} color={C.cyan} />
              <InfoRow label="Room" value={doc.room} color={C.violet} />
              <InfoRow label="Experience" value={doc.exp} color={C.amber} />
              <InfoRow
                label="Status"
                value={doc.status}
                color={
                  doc.status === "available"
                    ? C.emerald
                    : doc.status === "busy"
                      ? C.amber
                      : C.muted
                }
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
function BedsPage() {
  const [bedStats, setBedStats] = useState({ total: 0, occupied: 0, empty: 0 });
  const [streamOk, setStreamOk] = useState(true);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  const STREAM_URL = "http://10.22.0.248:5200/video_feed";

  useEffect(() => {
    // fetch current stats on load
    fetch("http://localhost:5001/beds")
      .then((r) => r.json())
      .then((data) => {
        if (data.total) setBedStats(data);
      })
      .catch(() => {});

    const socket = io("http://localhost:5001", {
      transports: ["polling", "websocket"],
    });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("bedUpdate", (data) => {
      setBedStats(data);
      setLastUpdate(data.time);
    });

    return () => socket.disconnect();
  }, []);

  const occ = bedStats.total
    ? ((bedStats.occupied / bedStats.total) * 100).toFixed(1)
    : 0;
  const occColor = occ > 90 ? C.red : occ > 70 ? C.amber : C.emerald;

  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 20px 60px" }}
    >
      <SectionTitle
        title="Bed Status"
        subtitle="YOLOv8 TFLite · Pi Camera · Real-time occupancy detection"
        accent={C.orange}
      />

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard
          icon="🛏️"
          label="Total Beds"
          value={bedStats.total}
          color={C.orange}
          delay={0}
        />
        <StatCard
          icon="🔴"
          label="Occupied"
          value={bedStats.occupied}
          color={C.red}
          delay={60}
        />
        <StatCard
          icon="🟢"
          label="Available"
          value={bedStats.empty}
          color={C.emerald}
          delay={120}
        />
        <StatCard
          icon="📊"
          label="Occupancy"
          value={`${occ}%`}
          color={occColor}
          delay={180}
        />
        <StatCard
          icon="📡"
          label="Live Feed"
          value={connected ? "LIVE" : "OFF"}
          color={connected ? C.emerald : C.red}
          delay={240}
        />
      </div>

      {/* Occupancy bar */}
      <Card style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <p
            style={{
              fontFamily: "'DM Mono',monospace",
              fontSize: 10,
              fontWeight: 700,
              color: C.muted,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            Overall Occupancy
          </p>
          <p
            style={{
              fontFamily: "'DM Mono',monospace",
              fontSize: 11,
              fontWeight: 700,
              color: occColor,
            }}
          >
            {occ}%
          </p>
        </div>
        <div
          style={{
            height: 10,
            background: C.surface,
            borderRadius: 5,
            overflow: "hidden",
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: `${occ}%`,
              height: "100%",
              background: `linear-gradient(90deg,${C.orange},${C.red})`,
              borderRadius: 5,
              transition: "width 1s ease",
              boxShadow: `0 0 12px ${C.red}55`,
            }}
          />
        </div>
        <p
          style={{
            fontFamily: "'DM Mono',monospace",
            fontSize: 11,
            fontWeight: 600,
            color: C.muted,
          }}
        >
          {bedStats.occupied} of {bedStats.total} beds occupied
          {lastUpdate && (
            <span style={{ marginLeft: 12, color: "#1a3040" }}>
              Last update: {lastUpdate}
            </span>
          )}
        </p>
      </Card>

      {/* Stream + quick stats side by side */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 280px",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Live stream */}
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderTop: `2px solid ${C.orange}`,
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "12px 18px",
              borderBottom: `1px solid ${C.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.orange,
              }}
            >
              🎥 Live Bed Monitor — YOLOv8
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: streamOk ? C.emerald : C.red,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: streamOk ? C.emerald : C.red,
                  boxShadow: `0 0 6px ${streamOk ? C.emerald : C.red}`,
                  animation: streamOk ? "blink 1.5s infinite" : "none",
                }}
              />
              {streamOk ? "LIVE" : "OFFLINE"}
            </div>
          </div>

          <div style={{ background: "#000" }}>
            {streamOk ? (
              <img
                src={STREAM_URL}
                alt="Bed Monitor Live Feed"
                style={{
                  width: "100%",
                  maxHeight: 420,
                  objectFit: "contain",
                  display: "block",
                }}
                onError={() => setStreamOk(false)}
              />
            ) : (
              <div
                style={{
                  height: 280,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 36 }}>📷</span>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  Stream offline
                </p>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 10,
                    color: "#1a3040",
                  }}
                >
                  Run python3 bed_monitor.py on the Pi
                </p>
                <button
                  onClick={() => setStreamOk(true)}
                  style={{
                    background: "none",
                    border: `1px solid ${C.orange}44`,
                    borderRadius: 8,
                    padding: "6px 14px",
                    fontFamily: "'DM Mono',monospace",
                    fontWeight: 700,
                    fontSize: 11,
                    color: C.orange,
                    cursor: "pointer",
                  }}
                >
                  ↺ Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stats panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Occupied */}
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.red}30`,
              borderLeft: `3px solid ${C.red}`,
              borderRadius: 12,
              padding: "18px 20px",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ fontSize: 28 }}>🔴</span>
            <p
              style={{
                fontFamily: "'Outfit',sans-serif",
                fontWeight: 800,
                fontSize: 42,
                color: C.red,
                lineHeight: 1,
              }}
            >
              {bedStats.occupied}
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: C.muted,
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              Occupied
            </p>
          </div>

          {/* Empty */}
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.emerald}30`,
              borderLeft: `3px solid ${C.emerald}`,
              borderRadius: 12,
              padding: "18px 20px",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ fontSize: 28 }}>🟢</span>
            <p
              style={{
                fontFamily: "'Outfit',sans-serif",
                fontWeight: 800,
                fontSize: 42,
                color: C.emerald,
                lineHeight: 1,
              }}
            >
              {bedStats.empty}
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: C.muted,
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              Available
            </p>
          </div>

          {/* Total */}
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.orange}30`,
              borderLeft: `3px solid ${C.orange}`,
              borderRadius: 12,
              padding: "18px 20px",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ fontSize: 28 }}>🛏️</span>
            <p
              style={{
                fontFamily: "'Outfit',sans-serif",
                fontWeight: 800,
                fontSize: 42,
                color: C.orange,
                lineHeight: 1,
              }}
            >
              {bedStats.total}
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: C.muted,
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              Total Beds
            </p>
          </div>
        </div>
      </div>

      {/* Legend */}
      <Card>
        <p
          style={{
            fontFamily: "'DM Mono',monospace",
            fontSize: 10,
            fontWeight: 700,
            color: C.muted,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Detection Legend
        </p>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {[
            {
              color: "#00ff00",
              label: "Empty Bed",
              desc: "Bed detected, no person inside",
            },
            {
              color: "#ff0000",
              label: "Occupied Bed",
              desc: "Person detected inside bed area",
            },
            {
              color: "#0000ff",
              label: "Person",
              desc: "Person detected in the frame",
            },
          ].map((item, i) => (
            <div
              key={i}
              style={{ display: "flex", alignItems: "center", gap: 10 }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: item.color,
                  flexShrink: 0,
                }}
              />
              <div>
                <p
                  style={{
                    fontFamily: "'Outfit',sans-serif",
                    fontWeight: 700,
                    fontSize: 13,
                    color: C.text,
                  }}
                >
                  {item.label}
                </p>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 10,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function AppointmentsPage() {
  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 20px 60px" }}
    >
      <SectionTitle
        title="Appointments"
        subtitle="Today's and upcoming appointment schedule"
        accent={C.rose}
      />

      {/* Cards layout */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Column headers */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "90px 1fr 1fr 130px 110px 110px 110px",
            padding: "10px 18px",
            background: C.surface,
            borderRadius: 10,
            border: `1px solid ${C.border}`,
          }}
        >
          {[
            "ID",
            "Patient",
            "Doctor",
            "Specialty",
            "Date",
            "Time",
            "Status",
          ].map((h) => (
            <p
              key={h}
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                color: C.muted,
                letterSpacing: 1.3,
                textTransform: "uppercase",
              }}
            >
              {h}
            </p>
          ))}
        </div>

        {APPOINTMENTS.map((apt, i) => (
          <div
            key={apt.id}
            style={{
              display: "grid",
              gridTemplateColumns: "90px 1fr 1fr 130px 110px 110px 110px",
              padding: "13px 18px",
              background: C.card,
              border: `1px solid ${C.border}`,
              borderLeft: `3px solid ${apt.status === "confirmed" ? C.emerald : apt.status === "pending" ? C.amber : C.red}`,
              borderRadius: 10,
              animation: `fadeUp .3s ease ${i * 40}ms both`,
            }}
          >
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 600,
                color: C.muted,
                alignSelf: "center",
              }}
            >
              {apt.id}
            </p>
            <div style={{ alignSelf: "center" }}>
              <p
                style={{
                  fontFamily: "'Outfit',sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                  color: C.text,
                }}
              >
                {apt.patient}
              </p>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 10,
                  fontWeight: 600,
                  color: C.muted,
                }}
              >
                Age: {apt.age} · {apt.type}
              </p>
            </div>
            <p
              style={{
                fontFamily: "'Outfit',sans-serif",
                fontSize: 13,
                color: C.violet,
                fontWeight: 600,
                alignSelf: "center",
              }}
            >
              {apt.doctor}
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 600,
                color: C.muted,
                alignSelf: "center",
              }}
            >
              {apt.specialty}
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 600,
                color: C.text,
                alignSelf: "center",
              }}
            >
              {apt.date}
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: C.cyan,
                alignSelf: "center",
              }}
            >
              {apt.time}
            </p>
            <div style={{ alignSelf: "center" }}>
              <StatusDot status={apt.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PatientsPage() {
  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 20px 60px" }}
    >
      <SectionTitle
        title="Patients"
        subtitle="Patient records, ward allocation and admission details"
        accent={C.emerald}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
          gap: 14,
        }}
      >
        {PATIENTS.map((p, i) => {
          const sc =
            p.status === "critical"
              ? C.red
              : p.status === "admitted"
                ? C.cyan
                : C.muted;
          return (
            <Card
              key={p.id}
              style={{ animation: `fadeUp .4s ease ${i * 55}ms both` }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <Avatar name={p.name} size={44} />
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      fontFamily: "'Outfit',sans-serif",
                      fontWeight: 700,
                      fontSize: 14,
                      color: C.text,
                      marginBottom: 2,
                    }}
                  >
                    {p.name}
                  </p>
                  <p
                    style={{
                      fontFamily: "'DM Mono',monospace",
                      fontSize: 11,
                      fontWeight: 600,
                      color: C.muted,
                    }}
                  >
                    Age: {p.age} · Blood: {p.blood}
                  </p>
                </div>
                <StatusDot status={p.status} />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <InfoRow label="Ward" value={p.ward} color={sc} />
                <InfoRow label="Bed" value={p.bed} color={C.orange} />
                <InfoRow label="Doctor" value={p.doctor} color={C.violet} />
                <InfoRow label="Admitted" value={p.admitted} color={C.muted} />
              </div>
              <div
                style={{
                  background: C.surface,
                  borderRadius: 8,
                  padding: "9px 12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <p
                    style={{
                      fontFamily: "'DM Mono',monospace",
                      fontSize: 9,
                      fontWeight: 700,
                      color: C.muted,
                      letterSpacing: 1.3,
                      textTransform: "uppercase",
                      marginBottom: 2,
                    }}
                  >
                    Diagnosis
                  </p>
                  <p
                    style={{
                      fontFamily: "'Outfit',sans-serif",
                      fontWeight: 700,
                      fontSize: 13,
                      color: C.text,
                    }}
                  >
                    {p.diagnosis}
                  </p>
                </div>
                <Badge
                  color={
                    p.status === "critical"
                      ? C.red
                      : p.status === "admitted"
                        ? C.cyan
                        : C.muted
                  }
                >
                  {p.status}
                </Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [lastSeen, setLastSeen] = useState(null);
  const [connected, setConnected] = useState(false);
  const [selected, setSelected] = useState(null);
  const [streamOk, setStreamOk] = useState(true);

  const STREAM_URL = "http://10.22.0.249:5100/video_feed";

  useEffect(() => {
    fetch("http://localhost:5001/attendance")
      .then((r) => r.json())
      .then((data) => setRecords(data))
      .catch(() => {});

    const socket = io("http://localhost:5001", {
      transports: ["polling", "websocket"],
    });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("attendanceUpdate", (data) => {
      if (data.allRecords) setRecords(data.allRecords);
      if (data.record) setLastSeen({ ...data.record, type: data.type });
    });

    return () => socket.disconnect();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayRec = records.filter((r) => r.date === today);
  const allNames = [...new Set(records.map((r) => r.name))];
  const displayed = selected
    ? records.filter((r) => r.name === selected)
    : records;

  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 20px 60px" }}
    >
      {/* Header + clear button */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 22,
        }}
      >
        <SectionTitle
          title="Attendance"
          subtitle="Face recognition · Pi Camera · LBPH Model · Clock In & Out"
          accent={C.violet}
        />
        <button
          onClick={() => {
            fetch("http://localhost:5001/attendance", { method: "DELETE" })
              .then((r) => r.json())
              .then(() => {
                setRecords([]);
                setLastSeen(null);
                setSelected(null);
              })
              .catch((err) => console.log(err));
          }}
          style={{
            background: "none",
            border: `1px solid ${C.red}44`,
            borderRadius: 8,
            padding: "7px 16px",
            fontFamily: "'DM Mono',monospace",
            fontWeight: 700,
            fontSize: 11,
            color: C.red,
            cursor: "pointer",
            letterSpacing: 1,
          }}
        >
          🗑 Clear All
        </button>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard
          icon="📅"
          label="Today"
          value={todayRec.length}
          color={C.violet}
          delay={0}
        />
        <StatCard
          icon="✅"
          label="Clocked In"
          value={todayRec.filter((r) => r.clockIn || r.time).length}
          color={C.emerald}
          delay={60}
        />
        <StatCard
          icon="🚪"
          label="Clocked Out"
          value={todayRec.filter((r) => r.clockOut).length}
          color={C.cyan}
          delay={120}
        />
        <StatCard
          icon="📡"
          label="Pi Camera"
          value={connected ? "LIVE" : "OFF"}
          color={connected ? C.emerald : C.red}
          delay={180}
        />
      </div>

      {/* Live stream + last seen side by side */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 340px",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Live stream panel */}
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderTop: `2px solid ${C.violet}`,
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "12px 18px",
              borderBottom: `1px solid ${C.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.violet,
              }}
            >
              📷 Face Recognition — Live Feed
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: streamOk ? C.emerald : C.red,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: streamOk ? C.emerald : C.red,
                  boxShadow: `0 0 6px ${streamOk ? C.emerald : C.red}`,
                  animation: streamOk ? "blink 1.5s infinite" : "none",
                }}
              />
              {streamOk ? "LIVE" : "OFFLINE"}
            </div>
          </div>

          <div style={{ background: "#000" }}>
            {streamOk ? (
              <img
                src={STREAM_URL}
                alt="Face Recognition Live Feed"
                style={{
                  width: "100%",
                  maxHeight: 380,
                  objectFit: "contain",
                  display: "block",
                }}
                onError={() => setStreamOk(false)}
              />
            ) : (
              <div
                style={{
                  height: 240,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 36 }}>📷</span>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  Stream offline
                </p>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 10,
                    color: "#1a3040",
                  }}
                >
                  Run python3 recognize.py on the Pi
                </p>
                <button
                  onClick={() => setStreamOk(true)}
                  style={{
                    background: "none",
                    border: `1px solid ${C.violet}44`,
                    borderRadius: 8,
                    padding: "6px 14px",
                    fontFamily: "'DM Mono',monospace",
                    fontWeight: 700,
                    fontSize: 11,
                    color: C.violet,
                    cursor: "pointer",
                  }}
                >
                  ↺ Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Last recognised + recent activity */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Last seen banner */}
          {lastSeen ? (
            <div
              style={{
                background:
                  lastSeen.type === "clockout"
                    ? `${C.cyan}12`
                    : `${C.violet}12`,
                border: `1px solid ${
                  lastSeen.type === "clockout" ? C.cyan + "40" : C.violet + "40"
                }`,
                borderLeft: `3px solid ${
                  lastSeen.type === "clockout" ? C.cyan : C.violet
                }`,
                borderRadius: 12,
                padding: "16px 18px",
                animation: "fadeUp .4s ease both",
                flex: 1,
              }}
            >
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: lastSeen.type === "clockout" ? C.cyan : C.violet,
                  marginBottom: 8,
                }}
              >
                {lastSeen.type === "clockout"
                  ? "🚪 Clocked Out"
                  : "📸 Face Recognised"}
              </p>
              <p
                style={{
                  fontFamily: "'Outfit',sans-serif",
                  fontWeight: 800,
                  fontSize: 20,
                  color: C.text,
                  marginBottom: 6,
                }}
              >
                {lastSeen.name}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 11,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  Clock In:&nbsp;
                  <span style={{ color: C.emerald }}>
                    {lastSeen.clockIn || lastSeen.time}
                  </span>
                </p>
                {lastSeen.clockOut && (
                  <p
                    style={{
                      fontFamily: "'DM Mono',monospace",
                      fontSize: 11,
                      fontWeight: 600,
                      color: C.muted,
                    }}
                  >
                    Clock Out:&nbsp;
                    <span style={{ color: C.cyan }}>{lastSeen.clockOut}</span>
                  </p>
                )}
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 10,
                    fontWeight: 600,
                    color: "#1a3040",
                  }}
                >
                  {lastSeen.date}
                </p>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                padding: "20px",
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <span style={{ fontSize: 32 }}>👁️</span>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 11,
                  fontWeight: 600,
                  color: C.muted,
                  textAlign: "center",
                }}
              >
                Waiting for face recognition...
              </p>
            </div>
          )}

          {/* Quick stats box */}
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              padding: "16px 18px",
            }}
          >
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.amber,
                marginBottom: 12,
              }}
            >
              Today's Summary
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {todayRec.length === 0 ? (
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 11,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  No records today
                </p>
              ) : (
                todayRec.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "6px 0",
                      borderBottom:
                        i < todayRec.length - 1
                          ? `1px solid ${C.border}`
                          : "none",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <Avatar name={r.name} size={26} />
                      <p
                        style={{
                          fontFamily: "'Outfit',sans-serif",
                          fontWeight: 700,
                          fontSize: 12,
                          color: C.text,
                        }}
                      >
                        {r.name}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p
                        style={{
                          fontFamily: "'DM Mono',monospace",
                          fontSize: 10,
                          fontWeight: 700,
                          color: C.emerald,
                        }}
                      >
                        {r.clockIn}
                      </p>
                      <p
                        style={{
                          fontFamily: "'DM Mono',monospace",
                          fontSize: 10,
                          fontWeight: 700,
                          color: r.clockOut ? C.cyan : C.muted,
                        }}
                      >
                        {r.clockOut || "In..."}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Person filter buttons */}
      {allNames.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 20,
          }}
        >
          <button
            onClick={() => setSelected(null)}
            style={{
              background: !selected ? `${C.violet}20` : "none",
              border: `1px solid ${!selected ? C.violet : C.border}`,
              borderRadius: 8,
              padding: "6px 14px",
              fontFamily: "'DM Mono',monospace",
              fontWeight: 700,
              fontSize: 11,
              color: !selected ? C.violet : C.muted,
              cursor: "pointer",
              letterSpacing: 1,
              transition: "all .2s",
            }}
          >
            All
          </button>
          {allNames.map((name) => (
            <button
              key={name}
              onClick={() => setSelected(name)}
              style={{
                background: selected === name ? `${C.violet}20` : "none",
                border: `1px solid ${selected === name ? C.violet : C.border}`,
                borderRadius: 8,
                padding: "6px 14px",
                fontFamily: "'DM Mono',monospace",
                fontWeight: 700,
                fontSize: 11,
                color: selected === name ? C.violet : C.muted,
                cursor: "pointer",
                letterSpacing: 1,
                transition: "all .2s",
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {/* Attendance table */}
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        {/* Table header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 120px 130px 130px 110px",
            padding: "12px 20px",
            background: C.surface,
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          {["Name", "Date", "Clock In", "Clock Out", "Status"].map((h) => (
            <p
              key={h}
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                color: C.muted,
                letterSpacing: 1.3,
                textTransform: "uppercase",
              }}
            >
              {h}
            </p>
          ))}
        </div>

        {/* Empty state */}
        {displayed.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 12,
                fontWeight: 600,
                color: C.muted,
              }}
            >
              📷 No records yet — waiting for face recognition...
            </p>
          </div>
        ) : (
          [...displayed].reverse().map((r, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 120px 130px 130px 110px",
                padding: "13px 20px",
                borderBottom:
                  i < displayed.length - 1 ? `1px solid ${C.border}` : "none",
                background: i % 2 === 0 ? "transparent" : "#ffffff03",
                animation: `fadeUp .3s ease ${i * 40}ms both`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  alignSelf: "center",
                }}
              >
                <Avatar name={r.name} size={34} />
                <p
                  style={{
                    fontFamily: "'Outfit',sans-serif",
                    fontWeight: 700,
                    fontSize: 13,
                    color: C.text,
                  }}
                >
                  {r.name}
                </p>
              </div>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 11,
                  fontWeight: 600,
                  color: C.muted,
                  alignSelf: "center",
                }}
              >
                {r.date}
              </p>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: C.emerald,
                  alignSelf: "center",
                }}
              >
                {r.clockIn || r.time || "—"}
              </p>
              <p
                style={{
                  fontFamily: "'DM Mono',monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: r.clockOut ? C.cyan : C.muted,
                  alignSelf: "center",
                }}
              >
                {r.clockOut || "Pending..."}
              </p>
              <div style={{ alignSelf: "center" }}>
                <StatusDot status={r.clockOut ? "completed" : "present"} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SecurityPage() {
  const [motionLog, setMotionLog] = useState([]);
  const [lastMotion, setLastMotion] = useState(null);
  const [connected, setConnected] = useState(false);
  const [streamOk, setStreamOk] = useState(true);

  // ── replace with your Pi's IP ──
  const PI_IP = "10.22.0.249";
  const STREAM_URL = `http://10.22.0.249:5050/video_feed`;

  useEffect(() => {
    fetch("http://localhost:5001/motion")
      .then((r) => r.json())
      .then((data) => setMotionLog(data))
      .catch(() => {});

    const socket = io("http://localhost:5001", {
      transports: ["polling", "websocket"],
    });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("motionUpdate", (data) => {
      if (data.allRecords) setMotionLog(data.allRecords);
      if (data.record) setLastMotion(data.record);
    });

    return () => socket.disconnect();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayCount = motionLog.filter((r) => r.date === today).length;

  return (
    <div
      style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 20px 60px" }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 22,
        }}
      >
        <SectionTitle
          title="Security & Footage"
          subtitle="Pi Camera · Motion Detection · Live Stream"
          accent={C.rose}
        />
        <button
          onClick={() => {
            fetch("http://localhost:5001/motion", { method: "DELETE" })
              .then((r) => r.json())
              .then(() => {
                setMotionLog([]);
                setLastMotion(null);
              })
              .catch((err) => console.log(err));
          }}
          style={{
            background: "none",
            border: `1px solid ${C.red}44`,
            borderRadius: 8,
            padding: "7px 16px",
            fontFamily: "'DM Mono',monospace",
            fontWeight: 700,
            fontSize: 11,
            color: C.red,
            cursor: "pointer",
            letterSpacing: 1,
          }}
        >
          🗑 Clear Log
        </button>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard
          icon="🚶"
          label="Today Events"
          value={todayCount}
          color={C.rose}
          delay={0}
        />
        <StatCard
          icon="📋"
          label="Total Log"
          value={motionLog.length}
          color={C.amber}
          delay={60}
        />
        <StatCard
          icon="📡"
          label="Socket"
          value={connected ? "LIVE" : "OFF"}
          color={connected ? C.emerald : C.red}
          delay={120}
        />
        <StatCard
          icon="🎥"
          label="Stream"
          value={streamOk ? "ONLINE" : "OFFLINE"}
          color={streamOk ? C.emerald : C.red}
          delay={180}
        />
      </div>

      {/* Live stream + motion log side by side */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* ── Live stream panel ── */}
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderTop: `2px solid ${C.rose}`,
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "12px 18px",
              borderBottom: `1px solid ${C.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.rose,
              }}
            >
              🎥 Live Camera Feed
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "'DM Mono',monospace",
                fontSize: 11,
                fontWeight: 700,
                color: streamOk ? C.emerald : C.red,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: streamOk ? C.emerald : C.red,
                  boxShadow: `0 0 6px ${streamOk ? C.emerald : C.red}`,
                  animation: streamOk ? "blink 1.5s infinite" : "none",
                }}
              />
              {streamOk ? "LIVE" : "OFFLINE"}
            </div>
          </div>

          {/* Stream */}
          <div style={{ background: "#000", position: "relative" }}>
            {streamOk ? (
              <img
                src={STREAM_URL}
                alt="Live Security Feed"
                style={{
                  width: "100%",
                  maxHeight: 420,
                  objectFit: "contain",
                  display: "block",
                }}
                onError={() => setStreamOk(false)}
              />
            ) : (
              <div
                style={{
                  height: 300,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 36 }}>📷</span>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  Stream offline
                </p>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 10,
                    color: "#1a3040",
                  }}
                >
                  Run python3 motion_stream.py on the Pi
                </p>
                <button
                  onClick={() => setStreamOk(true)}
                  style={{
                    background: "none",
                    border: `1px solid ${C.rose}44`,
                    borderRadius: 8,
                    padding: "6px 14px",
                    fontFamily: "'DM Mono',monospace",
                    fontWeight: 700,
                    fontSize: 11,
                    color: C.rose,
                    cursor: "pointer",
                  }}
                >
                  ↺ Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Motion alert log ── */}
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderTop: `2px solid ${C.amber}`,
            borderRadius: 12,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "12px 18px",
              borderBottom: `1px solid ${C.border}`,
            }}
          >
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.amber,
              }}
            >
              🚨 Motion Event Log
            </p>
          </div>

          <div style={{ flex: 1, overflowY: "auto", maxHeight: 420 }}>
            {motionLog.length === 0 ? (
              <div style={{ padding: "30px", textAlign: "center" }}>
                <p
                  style={{
                    fontFamily: "'DM Mono',monospace",
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.muted,
                  }}
                >
                  No motion events yet
                </p>
              </div>
            ) : (
              [...motionLog].reverse().map((r, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 16px",
                    borderBottom: `1px solid ${C.border}`,
                    background: i === 0 ? `${C.amber}08` : "transparent",
                    animation: i === 0 ? "fadeUp .3s ease both" : "none",
                  }}
                >
                  {/* icon based on type */}
                  <span style={{ fontSize: 18, flexShrink: 0 }}>
                    {r.type === "person"
                      ? "🚶"
                      : r.type === "animal"
                        ? "🐾"
                        : "📦"}
                  </span>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontFamily: "'DM Mono',monospace",
                        fontSize: 12,
                        fontWeight: 700,
                        color:
                          r.type === "person"
                            ? C.rose
                            : r.type === "animal"
                              ? C.amber
                              : C.cyan,
                      }}
                    >
                      {r.label || "Movement Detected"}
                    </p>
                    <p
                      style={{
                        fontFamily: "'DM Mono',monospace",
                        fontSize: 10,
                        fontWeight: 600,
                        color: C.muted,
                      }}
                    >
                      {r.date} · {r.time}
                    </p>
                  </div>
                  {/* type badge */}
                  <span
                    style={{
                      fontFamily: "'DM Mono',monospace",
                      fontSize: 9,
                      fontWeight: 700,
                      color:
                        r.type === "person"
                          ? C.rose
                          : r.type === "animal"
                            ? C.amber
                            : C.cyan,
                      background:
                        r.type === "person"
                          ? `${C.rose}18`
                          : r.type === "animal"
                            ? `${C.amber}18`
                            : `${C.cyan}18`,
                      border: `1px solid ${
                        r.type === "person"
                          ? C.rose
                          : r.type === "animal"
                            ? C.amber
                            : C.cyan
                      }40`,
                      borderRadius: 6,
                      padding: "2px 8px",
                      flexShrink: 0,
                    }}
                  >
                    {r.type ? r.type.toUpperCase() : "MOTION"}
                  </span>
                  {i === 0 && (
                    <span
                      style={{
                        fontFamily: "'DM Mono',monospace",
                        fontSize: 9,
                        fontWeight: 700,
                        color: C.emerald,
                        background: `${C.emerald}18`,
                        border: `1px solid ${C.emerald}40`,
                        borderRadius: 6,
                        padding: "2px 8px",
                        flexShrink: 0,
                      }}
                    >
                      LATEST
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Last motion banner */}
      {lastMotion && (
        <div
          style={{
            background: `${C.amber}10`,
            border: `1px solid ${C.amber}40`,
            borderLeft: `3px solid ${C.amber}`,
            borderRadius: 12,
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: 14,
            animation: "fadeUp .4s ease both",
          }}
        >
          <span style={{ fontSize: 28 }}>🚨</span>
          <div>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 10,
                fontWeight: 700,
                color: C.amber,
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 3,
              }}
            >
              Last Motion Event
            </p>
            <p
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 12,
                fontWeight: 700,
                color: C.text,
              }}
            >
              Movement detected at{" "}
              <span style={{ color: C.amber }}>{lastMotion.time}</span> ·{" "}
              {lastMotion.date}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("home");

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage setPage={setPage} />;
      case "dashboard":
        return <SmartHospitalDashboard />;
      case "doctors":
        return <DoctorsPage />;
      case "beds":
        return <BedsPage />;
      case "appointments":
        return <AppointmentsPage />;
      case "patients":
        return <PatientsPage />;
      case "attendance":
        return <AttendancePage />;
      case "security":
        return <SecurityPage />;
      default:
        return <HomePage setPage={setPage} />;
    }
  };

  return (
    <>
      <GlobalStyle />
      <Navbar page={page} setPage={setPage} />
      <main>{renderPage()}</main>
    </>
  );
}
