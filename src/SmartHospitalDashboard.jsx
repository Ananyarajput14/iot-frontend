import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";

const SOCKET_URL = "http://localhost:5001";
const MAX_HISTORY = 25;

const C = {
  bg:      "#080f17",
  surface: "#0c1620",
  card:    "#0e1c2a",
  border:  "#102030",
  text:    "#c8dce8",
  muted:   "#8ab4cc",
  cyan:    "#22d3ee",
  violet:  "#818cf8",
  amber:   "#fbbf24",
  emerald: "#34d399",
  red:     "#f43f5e",
};

const pushData = (arr, item, max) => {
  const next = [...arr, item];
  return next.length > max ? next.slice(next.length - max) : next;
};

const DarkTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#07111c", border:`1px solid ${C.border}`,
      borderRadius:8, padding:"8px 12px",
      fontFamily:"'DM Mono',monospace", fontSize:11, color:C.muted }}>
      <p style={{ color:"#1a3040", marginBottom:3 }}>{label}</p>
      {payload.map(p=>(
        <p key={p.name} style={{ color:p.color }}>
          {p.name}: <span style={{ color:C.text, fontWeight:700 }}>
            {typeof p.value==="number" ? p.value.toFixed(2) : p.value}
          </span>
        </p>
      ))}
    </div>
  );
};

function StatBadge({ label, value, unit="", color=C.cyan, icon }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8,
      background:`${color}12`, border:`1px solid ${color}30`,
      borderRadius:10, padding:"6px 14px" }}>
      {icon && <span style={{ fontSize:18 }}>{icon}</span>}
      <div>
        <p style={{ fontFamily:"'DM Mono',monospace", fontSize:9, fontWeight:700,
          color:C.muted, letterSpacing:1.5, textTransform:"uppercase" }}>{label}</p>
        <p style={{ fontFamily:"'DM Mono',monospace", fontSize:16,
          fontWeight:700, color, lineHeight:1.2 }}>
          {value ?? "—"}
          <span style={{ fontSize:10, color:C.muted, marginLeft:3 }}>{unit}</span>
        </p>
      </div>
    </div>
  );
}

function ChartCard({ title, accent=C.cyan, value, unit, children, alert }) {
  return (
    <div style={{ background:C.card,
      border:`1px solid ${alert ? C.red+"55" : C.border}`,
      borderTop:`2px solid ${alert ? C.red : accent}`,
      borderRadius:12, padding:"14px 16px 12px",
      boxShadow: alert ? `0 0 20px ${C.red}18` : "none",
      transition:"border .3s, box-shadow .3s" }}>
      <div style={{ display:"flex", justifyContent:"space-between",
        alignItems:"center", marginBottom:10 }}>
        <p style={{ fontFamily:"'DM Mono',monospace", fontSize:10, fontWeight:700,
          letterSpacing:2, textTransform:"uppercase",
          color: alert ? C.red : accent }}>
          {title}
          {alert && <span style={{ marginLeft:8, animation:"blink .8s infinite" }}>⚠</span>}
        </p>
        {value !== undefined && (
          <p style={{ fontFamily:"'DM Mono',monospace", fontSize:14,
            fontWeight:700, color: alert ? C.red : accent }}>
            {typeof value==="number" ? value.toFixed(2) : value}
            <span style={{ fontSize:9, color:C.muted, marginLeft:3 }}>{unit}</span>
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

function ConnBadge({ connected }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:7,
      fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:700,
      color: connected ? C.emerald : C.red,
      background:`${connected ? C.emerald : C.red}12`,
      border:`1px solid ${connected ? C.emerald : C.red}33`,
      borderRadius:8, padding:"5px 14px" }}>
      <span style={{ width:7, height:7, borderRadius:"50%",
        background: connected ? C.emerald : C.red,
        boxShadow:`0 0 8px ${connected ? C.emerald : C.red}` }}/>
      {connected ? "CONNECTED · Bluetooth Serial" : "DISCONNECTED"}
    </div>
  );
}

function GradChart({ id, color, data, dataKey, domain, height=130 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top:4, right:4, left:-20, bottom:0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.4}/>
            <stop offset="100%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#0b1c2c" strokeDasharray="2 4"/>
        <XAxis dataKey="time"
          tick={{ fill:C.muted, fontSize:8, fontWeight:600 }}
          interval="preserveStartEnd"/>
        <YAxis
          tick={{ fill:C.muted, fontSize:8, fontWeight:600 }}
          domain={domain||["auto","auto"]}/>
        <Tooltip content={<DarkTip/>}/>
        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5}
          fill={`url(#${id})`} name={dataKey}/>
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function SmartHospitalDashboard() {
  // ── all state inside the component ──
  const [connected,  setConnected]  = useState(false);
  const [history,    setHistory]    = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [alerts,     setAlerts]     = useState({ tempAlert:false, fireAlert:false });
  const socketRef = useRef(null);

  useEffect(()=>{
    const socket = io(SOCKET_URL, {
      transports:["polling","websocket"],
      reconnectionAttempts:10,
      reconnectionDelay:2000,
    });
    socketRef.current = socket;

    socket.on("connect",    ()=>setConnected(true));
    socket.on("disconnect", ()=>setConnected(false));

    // receives temperature + humidity readings
    socket.on("hospitalData", (data)=>{
      const pr = data.patientRoom;
       console.log("Received:", pr); 
      if (!pr) return;

      const t = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour:"2-digit", minute:"2-digit", second:"2-digit",
      });

      setLastUpdate(t);
      setHistory(prev => pushData(prev, {
        time:        t,
        temperature: parseFloat(pr.temperature) || 0,
        humidity:    parseFloat(pr.humidity)    || 0,
      }, MAX_HISTORY));
    });

    // receives alert messages sent separately by Arduino
    socket.on("hospitalAlert", (data)=>{
      setAlerts({ tempAlert: data.tempAlert, fireAlert: data.fireAlert });
      // auto clear after 5 seconds
      setTimeout(()=>setAlerts({ tempAlert:false, fireAlert:false }), 5000);
    });

    return ()=>socket.disconnect();
  },[]);

  // ── alert conditions from socket ──
  const latest    = history[history.length-1] || {};
  const tempAlert = alerts.tempAlert;
  const fireAlert = alerts.fireAlert;
  const anyAlert  = tempAlert || fireAlert;

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text,
      fontFamily:"'Outfit',sans-serif", padding:"28px 20px 60px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        @keyframes blink  { 0%,100%{opacity:1} 50%{opacity:.15} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* ── Header ── */}
      <div style={{ marginBottom:28 }}>
        <div style={{ display:"flex", justifyContent:"space-between",
          alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
          <div>
            <h1 style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800,
              fontSize:"clamp(18px,3vw,26px)", letterSpacing:1.5,
              background:`linear-gradient(90deg,${C.cyan},${C.violet})`,
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              marginBottom:4 }}>
              🏥 Patient Room Node — Live Monitor
            </h1>
            <p style={{ fontFamily:"'DM Mono',monospace", fontSize:11,
              fontWeight:600, color:C.muted, letterSpacing:1 }}>
              Arduino / ESP32 · HC-05 Bluetooth · DHT22 Sensor
              {lastUpdate && (
                <span style={{ marginLeft:14 }}>Last update: {lastUpdate}</span>
              )}
            </p>
          </div>

          <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>

            {/* ── Alert banner — shows exact Arduino message ── */}
            {anyAlert && (
              <div style={{
                display:"flex", alignItems:"center", gap:10,
                fontFamily:"'DM Mono',monospace", fontWeight:700,
                color:C.red, background:`${C.red}12`,
                border:`1px solid ${C.red}40`, borderRadius:8,
                padding:"8px 16px", animation:"blink .9s infinite",
              }}>
                <span style={{ fontSize:20 }}>
                  {fireAlert ? "🔥" : "🌡️"}
                </span>
                <div>
                  <p style={{ fontSize:12, marginBottom:2 }}>
                    {fireAlert
                      ? "ALERT! FIRE DETECTED!"
                      : "ALERT! HIGH TEMP OR HUMIDITY"}
                  </p>
                  <p style={{ fontSize:10, color:`${C.red}99`, fontWeight:600 }}>
                    {fireAlert
                      ? "Flame sensor triggered — check the room immediately"
                      : `Temp: ${latest.temperature?.toFixed(1)}°F · Humidity: ${latest.humidity?.toFixed(1)}% — exceeds safe limits`}
                  </p>
                </div>
              </div>
            )}

            <ConnBadge connected={connected}/>
          </div>
        </div>
      </div>

      {/* ── Waiting state ── */}
      {!connected && history.length===0 && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`,
          borderRadius:12, padding:"32px", textAlign:"center", marginBottom:24 }}>
          <p style={{ fontFamily:"'DM Mono',monospace", fontSize:13,
            fontWeight:600, color:C.muted, marginBottom:8 }}>
            ⏳ Waiting for Bluetooth data...
          </p>
          <p style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#1a3040" }}>
            Make sure HC-05 is on <span style={{ color:C.cyan }}>COM5</span> and Arduino
            is sending <span style={{ color:C.cyan }}>Temp: XX.XX F Humidity: XX.XX</span>
          </p>
        </div>
      )}

      {history.length > 0 && (
        <>
          {/* ── KPI badges ── */}
          <div style={{ display:"flex", gap:10, flexWrap:"wrap",
            marginBottom:24, animation:"fadeUp .4s ease both" }}>

            <StatBadge
              label="Temperature"
              value={latest.temperature?.toFixed(2)}
              unit="°F"
              color={tempAlert ? C.red : C.cyan}
              icon="🌡️"
            />

            <StatBadge
              label="Humidity"
              value={latest.humidity?.toFixed(2)}
              unit="%"
              color={tempAlert ? C.red : C.violet}
              icon="💧"
            />

            <StatBadge
              label="Flame"
              value={fireAlert ? "DETECTED" : "CLEAR"}
              color={fireAlert ? C.red : C.emerald}
              icon={fireAlert ? "🔥" : "✅"}
            />

            <StatBadge
              label="Data Points"
              value={history.length}
              unit={`/ ${MAX_HISTORY}`}
              color={C.amber}
              icon="📊"
            />

            {/* ── Status badge ── */}
            <StatBadge
              label="Status"
              value={
                fireAlert  ? "FIRE!"         :
                tempAlert  ? "HIGH TEMP/HUM" :
                             "NORMAL"
              }
              color={anyAlert ? C.red : C.emerald}
              icon={
                fireAlert ? "🔥" :
                tempAlert ? "🚨" :
                            "✅"
              }
            />
          </div>

          {/* ── Two main charts ── */}
          <div style={{ display:"grid",
            gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",
            gap:16, animation:"fadeUp .5s ease 100ms both" }}>

            <ChartCard
              title="Temperature (DHT22) °F"
              accent={tempAlert ? C.red : C.cyan}
              value={latest.temperature}
              unit="°F"
              alert={tempAlert}>
              <GradChart
                id="tempG"
                color={tempAlert ? C.red : C.cyan}
                data={history}
                dataKey="temperature"
                domain={[60,120]}
              />
            </ChartCard>

            <ChartCard
              title="Humidity (DHT22)"
              accent={tempAlert ? C.red : C.violet}
              value={latest.humidity}
              unit="%"
              alert={tempAlert}>
              <GradChart
                id="humG"
                color={tempAlert ? C.red : C.violet}
                data={history}
                dataKey="humidity"
                domain={[20,100]}
              />
            </ChartCard>
          </div>

          {/* ── Combined chart ── */}
          <div style={{ marginTop:16, animation:"fadeUp .5s ease 200ms both",
            background:C.card, border:`1px solid ${C.border}`,
            borderTop:`2px solid ${C.amber}`, borderRadius:12,
            padding:"14px 16px 12px" }}>
            <p style={{ fontFamily:"'DM Mono',monospace", fontSize:10, fontWeight:700,
              letterSpacing:2, textTransform:"uppercase",
              color:C.amber, marginBottom:10 }}>
              Temperature vs Humidity — Combined View
            </p>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={history} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                <defs>
                  <linearGradient id="cTG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.cyan}   stopOpacity={0.4}/>
                    <stop offset="100%" stopColor={C.cyan} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="cHG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.violet}   stopOpacity={0.35}/>
                    <stop offset="100%" stopColor={C.violet} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#0b1c2c" strokeDasharray="2 4"/>
                <XAxis dataKey="time"
                  tick={{ fill:C.muted, fontSize:8, fontWeight:600 }}
                  interval="preserveStartEnd"/>
                <YAxis tick={{ fill:C.muted, fontSize:8, fontWeight:600 }}/>
                <Tooltip content={<DarkTip/>}/>
                <Area type="monotone" dataKey="temperature"
                  stroke={C.cyan} strokeWidth={2} fill="url(#cTG)" name="temperature"/>
                <Area type="monotone" dataKey="humidity"
                  stroke={C.violet} strokeWidth={2} fill="url(#cHG)" name="humidity"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* ── Recent readings table ── */}
          <div style={{ marginTop:16, animation:"fadeUp .5s ease 300ms both",
            background:C.card, border:`1px solid ${C.border}`,
            borderRadius:12, overflow:"hidden" }}>
            <div style={{ padding:"12px 18px", background:C.surface,
              borderBottom:`1px solid ${C.border}`,
              display:"grid", gridTemplateColumns:"1fr 1fr 1fr" }}>
              {["Time","Temperature (°F)","Humidity (%)"].map(h=>(
                <p key={h} style={{ fontFamily:"'DM Mono',monospace", fontSize:10,
                  fontWeight:700, color:C.muted,
                  letterSpacing:1.3, textTransform:"uppercase" }}>{h}</p>
              ))}
            </div>
            {[...history].reverse().slice(0,8).map((row,i)=>(
              <div key={i} style={{ display:"grid",
                gridTemplateColumns:"1fr 1fr 1fr", padding:"10px 18px",
                borderBottom: i<7 ? `1px solid ${C.border}` : "none",
                background: i%2===0 ? "transparent" : "#ffffff03" }}>
                <p style={{ fontFamily:"'DM Mono',monospace", fontSize:11,
                  fontWeight:600, color:C.muted }}>{row.time}</p>
                <p style={{ fontFamily:"'DM Mono',monospace", fontSize:11,
                  fontWeight:700,
                  color: row.temperature > 82 ? C.red : C.cyan }}>
                  {row.temperature?.toFixed(2)}
                </p>
                <p style={{ fontFamily:"'DM Mono',monospace", fontSize:11,
                  fontWeight:700,
                  color: row.humidity > 65 ? C.red : C.violet }}>
                  {row.humidity?.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      <div style={{ marginTop:36, textAlign:"center",
        fontFamily:"'DM Mono',monospace", fontSize:10,
        color:"#0c1e2e", letterSpacing:1.5 }}>
        SMART HOSPITAL IoT · BLUETOOTH SERIAL · REACT + RECHARTS
      </div>
    </div>
  );
}