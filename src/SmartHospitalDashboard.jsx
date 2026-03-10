
import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from "recharts";

const SOCKET_URL = "http://localhost:5000";
const MAX_HISTORY = 25;

const C = {
  bg:       "#080f17",
  surface:  "#0c1620",
  border:   "#102030",
  text:     "#c8dce8",
  muted:    "#8ab4cc",
  cyan:     "#22d3ee",
  violet:   "#818cf8",
  rose:     "#fb7185",
  amber:    "#fbbf24",
  emerald:  "#34d399",
  orange:   "#fb923c",
  red:      "#f43f5e",
};
const push = (arr, item, max) => {
  const next = [...arr, item];
  return next.length > max ? next.slice(next.length - max) : next;
};

const Tooltip_ = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#07111c", border: `1px solid ${C.border}`,
      borderRadius: 8, padding: "8px 12px",
      fontFamily: "'DM Mono', monospace", fontSize: 11, color: C.muted
    }}>
      <p style={{ color: "#1e3448", marginBottom: 3 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}:{" "}
          <span style={{ color: C.text, fontWeight: 700 }}>
            {typeof p.value === "number" ? p.value.toFixed(2) : p.value}
          </span>
        </p>
      ))}
    </div>
  );
};

function StatBadge({ label, value, unit = "", color = C.cyan, icon }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      background: `${color}12`, border: `1px solid ${color}30`,
      borderRadius: 10, padding: "6px 14px",
    }}>
      {icon && <span style={{ fontSize: 16 }}>{icon}</span>}
      <div>
        <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: C.muted, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 600 }}>{label}</p>
        <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 15, fontWeight: 700, color, lineHeight: 1.1 }}>
          {value}<span style={{ fontSize: 9, color: C.muted, marginLeft: 3 }}>{unit}</span>
        </p>
      </div>
    </div>
  );
}

function MiniChart({ data, dataKey, color, height = 80, domain, stepped }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 2, left: -30, bottom: 0 }}>
        <defs>
          <linearGradient id={`g_${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.4} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#0d1e2e" strokeDasharray="2 4" />
        <XAxis dataKey="time" tick={{ fill: "#8ab4cc", fontSize: 8, fontWeight: 600 }} interval="preserveStartEnd" />
        <YAxis tick={{ fill: "#8ab4cc", fontSize: 8, fontWeight: 600 }} domain={domain || ["auto", "auto"]} />
        <Tooltip content={<Tooltip_ />} />
        <Area
          type={stepped ? "stepAfter" : "monotone"}
          dataKey={dataKey} stroke={color} strokeWidth={2}
          fill={`url(#g_${dataKey})`} name={dataKey}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function ChartCard({ title, accent = C.cyan, children, alert = false, slim = false }) {
  return (
    <div style={{
      background: C.surface,
      border: `1px solid ${alert ? C.red + "60" : C.border}`,
      borderTop: `2px solid ${alert ? C.red : accent}`,
      borderRadius: 12,
      padding: slim ? "12px 14px 10px" : "14px 16px 12px",
      boxShadow: alert ? `0 0 20px ${C.red}18` : "none",
      transition: "border .3s, box-shadow .3s",
    }}>
      <p style={{
        fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700,
        letterSpacing: 1.8, textTransform: "uppercase",
        color: alert ? C.red : accent, marginBottom: 10,
      }}>
        {title}
        {alert && <span style={{ marginLeft: 8, animation: "blink .8s infinite" }}>⚠</span>}
      </p>
      {children}
    </div>
  );
}

function Module({ icon, title, tag, subtitle, accent, children, delay = 0 }) {
  return (
    <section style={{
      background: "#090f18",
      border: `1px solid ${accent}22`,
      borderRadius: 16,
      overflow: "hidden",
      animation: `rise .5s ease ${delay}ms both`,
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "14px 20px",
        background: `linear-gradient(90deg, ${accent}18 0%, transparent 100%)`,
        borderBottom: `1px solid ${accent}20`,
      }}>
        <span style={{ fontSize: 24 }}>{icon}</span>
        <div style={{ flex: 1 }}>
          <h2 style={{
            fontFamily: "'Outfit', sans-serif", fontWeight: 800,
            fontSize: 15, letterSpacing: 1.2, textTransform: "uppercase", color: accent,
          }}>{title}</h2>
          <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: "#8ab4cc", marginTop: 1, fontWeight: 600 }}>{subtitle}</p>
        </div>
        <span style={{
          fontFamily: "'DM Mono',monospace", fontSize: 9, letterSpacing: 1.5,
          color: accent, background: `${accent}18`,
          border: `1px solid ${accent}40`, borderRadius: 6, padding: "3px 10px",
        }}>{tag}</span>
      </div>
      <div style={{ padding: "16px 18px 20px" }}>{children}</div>
    </section>
  );
}

function ConnBadge({ connected }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 7,
      fontFamily: "'DM Mono',monospace", fontSize: 12,
      color: connected ? C.emerald : C.red,
      background: `${connected ? C.emerald : C.red}12`,
      border: `1px solid ${connected ? C.emerald : C.red}33`,
      borderRadius: 8, padding: "5px 12px",
    }}>
      <span style={{
        width: 7, height: 7, borderRadius: "50%",
        background: connected ? C.emerald : C.red,
        boxShadow: `0 0 8px ${connected ? C.emerald : C.red}`,
        animation: connected ? "pulse 2s infinite" : "none",
      }} />
      {connected ? "CONNECTED · localhost:5000" : "DISCONNECTED"}
    </div>
  );
}

function PatientRoomModule({ history }) {
  const l = history[history.length - 1] || {};
  const fireAlert = l.fire === 1;
  const smokeAlert = l.smoke > 240;
  return (
    <Module icon="🏥" title="Patient Room Node" tag="NODE A"
      subtitle="Arduino / ESP32 · DHT22 · MQ-2 · LDR · Fire Sensor"
      accent={C.cyan} delay={0}>
      {/* KPI row */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <StatBadge label="Temp"  value={l.temperature} unit="°C"  color={C.cyan}    icon="🌡️" />
        <StatBadge label="Humid" value={l.humidity}    unit="%"   color="#67e8f9"   icon="💧" />
        <StatBadge label="Light" value={l.light}       unit="lux" color={C.amber}   icon="💡" />
        <StatBadge label="Smoke" value={l.smoke}       unit="ppm" color={smokeAlert ? C.red : C.emerald} icon="💨" />
        <StatBadge label="Fire"  value={fireAlert ? "DETECTED" : "CLEAR"} color={fireAlert ? C.red : C.emerald} icon="🔥" />
      </div>
      {/* Charts grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <ChartCard title="Temperature" accent={C.cyan}>
          <MiniChart data={history} dataKey="temperature" color={C.cyan} domain={[20, 32]} />
        </ChartCard>
        <ChartCard title="Humidity" accent="#67e8f9">
          <MiniChart data={history} dataKey="humidity" color="#67e8f9" domain={[40, 70]} />
        </ChartCard>
        <ChartCard title="Ambient Light" accent={C.amber}>
          <MiniChart data={history} dataKey="light" color={C.amber} domain={[150, 420]} />
        </ChartCard>
        <ChartCard title="Smoke (MQ-2)" accent={smokeAlert ? C.red : C.emerald} alert={smokeAlert}>
          <MiniChart data={history} dataKey="smoke" color={smokeAlert ? C.red : C.emerald} domain={[150, 300]} />
        </ChartCard>
        <ChartCard title="Fire Sensor" accent={C.orange} alert={fireAlert}>
          <MiniChart data={history} dataKey="fire" color={C.orange} domain={[0, 1.2]} stepped />
        </ChartCard>
      </div>
    </Module>
  );
}

function SecurityModule({ history }) {
  const l = history[history.length - 1] || {};
  const flameAlert = l.flame === 1;
  const smokeAlert = l.smoke > 250;
  return (
    <Module icon="📷" title="Security / Corridor Node" tag="NODE B"
      subtitle="Raspberry Pi · Pi Camera · Fire & Smoke Detection"
      accent={C.violet} delay={100}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <StatBadge label="Smoke"  value={l.smoke}       unit="ppm" color={smokeAlert ? C.red : C.emerald} icon="💨" />
        <StatBadge label="Flame"  value={flameAlert ? "FIRE!" : "CLEAR"} color={flameAlert ? C.red : C.emerald} icon="🔥" />
        <StatBadge label="Link"   value={l.linkStatus === 1 ? "UP" : "DOWN"} color={l.linkStatus ? C.emerald : C.red} icon="📡" />
        <StatBadge label="Temp"   value={l.temperature} unit="°C"  color={C.violet} icon="🌡️" />
        <StatBadge label="Humid"  value={l.humidity}    unit="%"   color="#a5b4fc" icon="💧" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <ChartCard title="Smoke" accent={smokeAlert ? C.red : C.violet} alert={smokeAlert}>
          <MiniChart data={history} dataKey="smoke" color={smokeAlert ? C.red : C.violet} domain={[150, 310]} />
        </ChartCard>
        <ChartCard title="Flame Sensor" accent={C.orange} alert={flameAlert}>
          <MiniChart data={history} dataKey="flame" color={C.orange} domain={[0, 1.2]} stepped />
        </ChartCard>
        <ChartCard title="Link Status" accent={C.emerald}>
          <MiniChart data={history} dataKey="linkStatus" color={C.emerald} domain={[0, 1.2]} stepped />
        </ChartCard>
        <ChartCard title="Temperature" accent={C.violet}>
          <MiniChart data={history} dataKey="temperature" color={C.violet} domain={[22, 32]} />
        </ChartCard>
        <ChartCard title="Humidity" accent="#a5b4fc">
          <MiniChart data={history} dataKey="humidity" color="#a5b4fc" domain={[45, 65]} />
        </ChartCard>
      </div>
    </Module>
  );
}

function FrontDeskModule({ history }) {
  const l = history[history.length - 1] || {};
  const barData = [
    { name: "Doctors",  value: l.doctorsPresent, fill: C.cyan },
    { name: "Nurses",   value: l.nursesPresent,  fill: C.violet },
    { name: "Att.Rate", value: l.attendanceRate, fill: C.emerald },
  ];
  return (
    <Module icon="🖥️" title="Front Desk Node" tag="NODE C"
      subtitle="Raspberry Pi · Staff Attendance Management"
      accent={C.rose} delay={200}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <StatBadge label="Doctors"      value={l.doctorsPresent}  color={C.cyan}    icon="👨‍⚕️" />
        <StatBadge label="Nurses"       value={l.nursesPresent}   color={C.violet}  icon="👩‍⚕️" />
        <StatBadge label="Att. Rate"    value={l.attendanceRate}  unit="%" color={l.attendanceRate >= 90 ? C.emerald : C.amber} icon="📋" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <ChartCard title="Staff Overview" accent={C.rose}>
          <ResponsiveContainer width="100%" height={80}>
            <BarChart data={barData} margin={{ top: 2, right: 2, left: -30, bottom: 0 }}>
              <CartesianGrid stroke="#0d1e2e" strokeDasharray="2 4" />
              <XAxis dataKey="name" tick={{ fill: "#8ab4cc", fontSize: 9, fontWeight: 600 }}  />
              <YAxis tick={{ fill: "#8ab4cc", fontSize: 8, fontWeight: 600 }} />
              <Tooltip content={<Tooltip_ />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Doctors Present" accent={C.cyan}>
          <MiniChart data={history} dataKey="doctorsPresent" color={C.cyan} domain={[0, 14]} />
        </ChartCard>
        <ChartCard title="Nurses Present" accent={C.violet}>
          <MiniChart data={history} dataKey="nursesPresent" color={C.violet} domain={[0, 24]} />
        </ChartCard>
        <ChartCard title="Attendance Rate" accent={C.emerald}>
          <MiniChart data={history} dataKey="attendanceRate" color={C.emerald} domain={[70, 105]} />
        </ChartCard>
      </div>
    </Module>
  );
}

function WardModule({ history }) {
  const l = history[history.length - 1] || {};
  const occ = l.totalBeds ? ((l.occupiedBeds / l.totalBeds) * 100).toFixed(1) : 0;
  const occColor = occ > 88 ? C.red : occ > 70 ? C.amber : C.emerald;
  return (
    <Module icon="🛏️" title="Ward Node" tag="NODE D"
      subtitle="Raspberry Pi · Bed Occupancy & Availability Tracking"
      accent={C.orange} delay={300}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <StatBadge label="Total Beds"  value={l.totalBeds}     color={C.orange}  icon="🛏️" />
        <StatBadge label="Occupied"    value={l.occupiedBeds}  color={C.red}     icon="🔴" />
        <StatBadge label="Available"   value={l.availableBeds} color={C.emerald} icon="🟢" />
        <StatBadge label="Occupancy"   value={`${occ}%`}       color={occColor}  icon="📊" />
      </div>

      {/* Occupancy bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: C.muted, letterSpacing: 1 }}>BED OCCUPANCY</span>
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: occColor, fontWeight: 700 }}>{occ}%</span>
        </div>
        <div style={{ height: 8, background: "#0c1e2e", borderRadius: 4, overflow: "hidden" }}>
          <div style={{
            width: `${occ}%`, height: "100%", background: occColor,
            borderRadius: 4, transition: "width .8s ease",
            boxShadow: `0 0 10px ${occColor}88`,
          }} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <ChartCard title="Occupied Beds" accent={C.red}>
          <MiniChart data={history} dataKey="occupiedBeds" color={C.red} domain={[15, 50]} />
        </ChartCard>
        <ChartCard title="Available Beds" accent={C.emerald}>
          <MiniChart data={history} dataKey="availableBeds" color={C.emerald} domain={[0, 35]} />
        </ChartCard>
        {/* Stacked area for both */}
        <ChartCard title="Beds Over Time" accent={C.orange}>
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={history} margin={{ top: 2, right: 2, left: -30, bottom: 0 }}>
              <defs>
                <linearGradient id="gOcc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.red} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={C.red} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gAvl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.emerald} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={C.emerald} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#0d1e2e" strokeDasharray="2 4" />
              <XAxis dataKey="time" tick={{ fill: "#8ab4cc", fontSize: 8, fontWeight: 600 }} interval="preserveStartEnd" />
              <YAxis tick={{ fill: "#8ab4cc", fontSize: 8, fontWeight: 600 }} />
              <Tooltip content={<Tooltip_ />} />
              <Area type="monotone" dataKey="occupiedBeds"  stroke={C.red}     strokeWidth={2} fill="url(#gOcc)" name="Occupied" />
              <Area type="monotone" dataKey="availableBeds" stroke={C.emerald} strokeWidth={1.5} fill="url(#gAvl)" name="Available" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </Module>
  );
}

export default function SmartHospitalDashboard() {
  const [connected, setConnected] = useState(false);
  const [prHistory,  setPrHistory]  = useState([]);
  const [secHistory, setSecHistory] = useState([]);
  const [fdHistory,  setFdHistory]  = useState([]);
  const [wdHistory,  setWdHistory]  = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect",    () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("hospitalData", (data) => {
      const t = new Date().toLocaleTimeString();
      setLastUpdate(t);
      setPrHistory (prev => push(prev,  { ...data.patientRoom, time: t }, MAX_HISTORY));
      setSecHistory(prev => push(prev,  { ...data.security,    time: t }, MAX_HISTORY));
      setFdHistory (prev => push(prev,  { ...data.frontDesk,   time: t }, MAX_HISTORY));
      setWdHistory (prev => push(prev,  { ...data.ward,        time: t }, MAX_HISTORY));
    });

    return () => socket.disconnect();
  }, []);

  const anyAlert =
    (prHistory[prHistory.length-1]?.fire === 1) ||
    (secHistory[secHistory.length-1]?.flame === 1) ||
    (prHistory[prHistory.length-1]?.smoke > 240) ||
    (secHistory[secHistory.length-1]?.smoke > 250);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Outfit', sans-serif", padding: "24px 20px 60px" }}>

      {/* ── Fonts + keyframes ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: #102030; border-radius: 4px; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.1} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes rise  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* ── Header ── */}
      <header style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{
              fontFamily: "'Outfit', sans-serif", fontWeight: 800,
              fontSize: "clamp(18px, 3vw, 28px)", letterSpacing: 1.5,
              background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              marginBottom: 4,
            }}>
              🏨 Smart Hospital IoT Dashboard
            </h1>
            <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: C.muted, letterSpacing: 1, fontWeight: 600 }}>
              Multi-Node Real-time Monitoring System
              {lastUpdate && <span style={{ marginLeft: 12, color: "#8ab4cc", fontWeight: 600 }}>Last update: {lastUpdate}</span>}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {anyAlert && (
              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Mono',monospace", fontSize: 11,
                color: C.red, background: `${C.red}12`,
                border: `1px solid ${C.red}40`, borderRadius: 8, padding: "5px 12px",
                animation: "blink .9s infinite",
              }}>
                ⚠ ALERT ACTIVE
              </div>
            )}
            <ConnBadge connected={connected} />
          </div>
        </div>

        {/* Connection waiting state */}
        {!connected && prHistory.length === 0 && (
          <div style={{
            marginTop: 24, padding: "24px", textAlign: "center",
            background: C.surface, border: `1px solid ${C.border}`,
            borderRadius: 12,
          }}>
            <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 13, color: C.muted, marginBottom: 8 }}>
              ⏳ Waiting for server connection...
            </p>
            <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: "#1a3040" }}>
              Make sure your backend is running: <span style={{ color: C.cyan }}>node server.js</span>
            </p>
          </div>
        )}
      </header>

      {/* ── Node panels ── */}
      {prHistory.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <PatientRoomModule history={prHistory} />
          <SecurityModule    history={secHistory} />
          <FrontDeskModule   history={fdHistory} />
          <WardModule        history={wdHistory} />
        </div>
      )}

      <footer style={{
        marginTop: 40, textAlign: "center",
        fontFamily: "'DM Mono',monospace", fontSize: 10,
        color: "#8ab4cc", letterSpacing: 1.5, fontWeight: 600,
      }}>
        SMART HOSPITAL IoT SYSTEM · REACT + SOCKET.IO + RECHARTS
      </footer>
    </div>
  );
}