/**
 * SOMNUS — Apple-Style Sleep Tracking PWA
 * A high-fidelity, production-grade React application
 * featuring glassmorphism, Framer Motion, gamification, and AI sound scapes.
 */

import { useState, useEffect, useRef, useReducer, useCallback } from "react";
import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";
import {
  Moon, Sun, Bell, BellOff, Music2, Zap, Trophy, ChevronRight,
  Flame, Star, Shield, Crown, Droplets, Wind, Waves, CloudRain,
  Volume2, VolumeX, Play, Pause, SkipForward, Activity, TrendingUp,
  Award, Target, Sparkles, Eye, EyeOff, AlarmClock, User, Settings,
  BarChart3, Headphones, Clock, Check, X, Plus, Minus, ChevronUp, ChevronDown
} from "lucide-react";

// ─────────────────────────────────────────────
// STATE MANAGEMENT — useReducer for XP/Level/Alarm
// ─────────────────────────────────────────────

const XP_PER_LEVEL = 500;

const initialState = {
  xp: 1240,
  level: 3,
  streakDays: 7,
  alarmEnabled: true,
  alarmHour: 6,
  alarmMinute: 30,
  completedQuests: [],
  activeSound: null,
  soundVolume: 0.7,
  isSoundPlaying: false,
  totalSleepHours: 54.2,
};

function appReducer(state, action) {
  switch (action.type) {
    case "COMPLETE_QUEST": {
      if (state.completedQuests.includes(action.id)) return state;
      const newXp = state.xp + action.xp;
      const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;
      return {
        ...state,
        xp: newXp,
        level: newLevel,
        completedQuests: [...state.completedQuests, action.id],
      };
    }
    case "TOGGLE_ALARM":
      return { ...state, alarmEnabled: !state.alarmEnabled };
    case "SET_ALARM_HOUR":
      return { ...state, alarmHour: action.value };
    case "SET_ALARM_MINUTE":
      return { ...state, alarmMinute: action.value };
    case "SET_ACTIVE_SOUND":
      return {
        ...state,
        activeSound: action.id,
        isSoundPlaying: action.id !== null,
      };
    case "TOGGLE_SOUND_PLAYING":
      return { ...state, isSoundPlaying: !state.isSoundPlaying };
    case "SET_VOLUME":
      return { ...state, soundVolume: action.value };
    default:
      return state;
  }
}

// ─────────────────────────────────────────────
// DATA — Quests, Sounds, Leaderboard, Sleep Graph
// ─────────────────────────────────────────────

const QUESTS = [
  { id: "blue_light", label: "No Blue Light", desc: "Avoid screens 1hr before bed", xp: 80, icon: Eye, color: "from-violet-500 to-purple-700" },
  { id: "cold_shower", label: "Cold Shower", desc: "5-min cold shower before sleep", xp: 100, icon: Droplets, color: "from-cyan-400 to-blue-600" },
  { id: "meditation", label: "Meditation", desc: "10-min mindfulness session", xp: 90, icon: Sparkles, color: "from-amber-400 to-orange-600" },
  { id: "no_caffeine", label: "No Caffeine", desc: "Zero caffeine after 2pm", xp: 70, icon: Zap, color: "from-yellow-400 to-lime-600" },
  { id: "sleep_time", label: "Lights Out by 11", desc: "In bed before 11:00 PM", xp: 120, icon: Moon, color: "from-indigo-500 to-blue-700" },
  { id: "wind_down", label: "Wind Down Ritual", desc: "30-min analog wind-down", xp: 85, icon: Wind, color: "from-pink-400 to-rose-600" },
];

const SOUNDS = [
  { id: "rain", label: "Rain", icon: CloudRain, color: "#60a5fa", waveColor: "#3b82f6" },
  { id: "ocean", label: "Ocean", icon: Waves, color: "#34d399", waveColor: "#10b981" },
  { id: "wind", label: "Forest Wind", icon: Wind, color: "#a78bfa", waveColor: "#8b5cf6" },
  { id: "white_noise", label: "White Noise", icon: Volume2, color: "#fb923c", waveColor: "#f97316" },
  { id: "lo_fi", label: "Lo-Fi Beats", icon: Music2, color: "#f472b6", waveColor: "#ec4899" },
  { id: "fire", label: "Crackling Fire", icon: Flame, color: "#fbbf24", waveColor: "#f59e0b" },
];

const LEADERBOARD = [
  { rank: 1, name: "Aurora K.", avatar: "AK", xp: 9820, streak: 42, badge: "crown" },
  { rank: 2, name: "James M.", avatar: "JM", xp: 8450, streak: 31, badge: "shield" },
  { rank: 3, name: "Priya S.", avatar: "PS", xp: 7730, streak: 28, badge: "star" },
  { rank: 4, name: "You", avatar: "ME", xp: 1240, streak: 7, badge: "flame", isMe: true },
  { rank: 5, name: "Lena V.", avatar: "LV", xp: 980, streak: 5, badge: null },
  { rank: 6, name: "Tom R.", avatar: "TR", xp: 720, streak: 3, badge: null },
];

const SLEEP_DATA = [
  { day: "Mon", hours: 7.2, quality: 82 },
  { day: "Tue", hours: 6.5, quality: 71 },
  { day: "Wed", hours: 8.1, quality: 91 },
  { day: "Thu", hours: 7.8, quality: 88 },
  { day: "Fri", hours: 5.9, quality: 63 },
  { day: "Sat", hours: 8.5, quality: 95 },
  { day: "Sun", hours: 7.4, quality: 84 },
];

// ─────────────────────────────────────────────
// ANIMATION VARIANTS
// ─────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, type: "spring", stiffness: 100, damping: 18 },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 160, damping: 22 } },
};

// ─────────────────────────────────────────────
// ANIMATED WAVE — for DreamScapes sound machine
// ─────────────────────────────────────────────

function AnimatedWave({ color, isPlaying, amplitude = 28, speed = 1 }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const waves = [
        { amp: amplitude, freq: 0.018, phase: phaseRef.current, alpha: 0.6 },
        { amp: amplitude * 0.6, freq: 0.025, phase: phaseRef.current * 1.3, alpha: 0.4 },
        { amp: amplitude * 0.3, freq: 0.04, phase: phaseRef.current * 0.7, alpha: 0.25 },
      ];

      waves.forEach(({ amp, freq, phase, alpha }) => {
        ctx.beginPath();
        for (let x = 0; x <= W; x++) {
          const y = H / 2 + Math.sin(x * freq + phase) * amp * (isPlaying ? 1 : 0.15);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color + Math.floor(alpha * 255).toString(16).padStart(2, "0");
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      if (isPlaying) phaseRef.current += 0.04 * speed;
      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [color, isPlaying, amplitude, speed]);

  return <canvas ref={canvasRef} width={200} height={60} className="w-full h-full" />;
}

// ─────────────────────────────────────────────
// SVG SLEEP GRAPH
// ─────────────────────────────────────────────

function SleepGraph({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const W = 580, H = 160, PAD = { top: 16, bottom: 32, left: 8, right: 8 };
  const maxHours = 10;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const xStep = plotW / (data.length - 1);

  const points = data.map((d, i) => ({
    x: PAD.left + i * xStep,
    y: PAD.top + plotH - (d.hours / maxHours) * plotH,
    ...d,
  }));

  const pathD = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      const cpx = (prev.x + p.x) / 2;
      return `C ${cpx} ${prev.y}, ${cpx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(" ");

  const areaD =
    pathD +
    ` L ${points[points.length - 1].x} ${PAD.top + plotH} L ${points[0].x} ${PAD.top + plotH} Z`;

  return (
    <div className="relative w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 320 }}>
        <defs>
          <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[4, 6, 8, 10].map((h) => {
          const y = PAD.top + plotH - (h / maxHours) * plotH;
          return (
            <g key={h}>
              <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y}
                stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="4 6" />
              <text x={PAD.left} y={y - 4} fill="rgba(255,255,255,0.2)"
                fontSize="9" fontFamily="system-ui">{h}h</text>
            </g>
          );
        })}

        {/* Area fill */}
        <motion.path
          d={areaD}
          fill="url(#sleepGrad)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
        />

        {/* Line */}
        <motion.path
          d={pathD}
          fill="none"
          stroke="url(#lineGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#a5b4fc" />
          </linearGradient>
        </defs>

        {/* Data points */}
        {points.map((p, i) => (
          <g key={i} style={{ cursor: "pointer" }}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}>
            <circle cx={p.x} cy={p.y} r={hoveredIdx === i ? 7 : 4}
              fill={hoveredIdx === i ? "#818cf8" : "#6366f1"}
              stroke="rgba(0,0,0,0.8)" strokeWidth="2"
              style={{ transition: "r 0.15s, fill 0.15s" }} />
            {hoveredIdx === i && (
              <g>
                <rect x={p.x - 28} y={p.y - 30} width={56} height={22} rx={6}
                  fill="rgba(30,30,50,0.95)" stroke="rgba(129,140,248,0.4)" strokeWidth="0.5" />
                <text x={p.x} y={p.y - 14} textAnchor="middle"
                  fill="#c7d2fe" fontSize="11" fontFamily="system-ui" fontWeight="600">
                  {p.hours}h · {p.quality}%
                </text>
              </g>
            )}
            {/* Day labels */}
            <text x={p.x} y={H - 4} textAnchor="middle"
              fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="system-ui">
              {p.day}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────
// XP PROGRESS BAR
// ─────────────────────────────────────────────

function XpBar({ xp, level }) {
  const xpInLevel = xp % XP_PER_LEVEL;
  const pct = (xpInLevel / XP_PER_LEVEL) * 100;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 text-white text-xs font-bold shadow-lg">
        {level}
      </div>
      <div className="flex-1">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-blue-400"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </div>
      </div>
      <span className="text-[10px] text-white/40 font-mono">{xpInLevel}/{XP_PER_LEVEL}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// CONFETTI BURST
// ─────────────────────────────────────────────

function ConfettiBurst({ trigger, origin }) {
  const particles = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    angle: (360 / 22) * i + Math.random() * 20 - 10,
    distance: 60 + Math.random() * 80,
    color: ["#818cf8", "#34d399", "#fb923c", "#f472b6", "#fbbf24", "#60a5fa"][i % 6],
    size: 4 + Math.random() * 6,
  }));

  return (
    <AnimatePresence>
      {trigger && (
        <div className="pointer-events-none fixed inset-0 z-50">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full"
              style={{
                left: origin?.x ?? "50%",
                top: origin?.y ?? "50%",
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos((p.angle * Math.PI) / 180) * p.distance,
                y: Math.sin((p.angle * Math.PI) / 180) * p.distance,
                opacity: 0,
                scale: 0,
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              exit={{ opacity: 0 }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────
// QUEST CARD
// ─────────────────────────────────────────────

function QuestCard({ quest, completed, onComplete }) {
  const [burst, setBurst] = useState(false);
  const [burstOrigin, setBurstOrigin] = useState(null);
  const Icon = quest.icon;

  const handleClick = (e) => {
    if (completed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setBurstOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setBurst(true);
    onComplete(quest.id, quest.xp);
    setTimeout(() => setBurst(false), 900);
  };

  return (
    <>
      <ConfettiBurst trigger={burst} origin={burstOrigin} />
      <motion.div
        variants={fadeUp}
        whileHover={completed ? {} : { scale: 1.02, y: -2 }}
        whileTap={completed ? {} : { scale: 0.97 }}
        onClick={handleClick}
        className={`relative overflow-hidden rounded-2xl p-4 cursor-pointer select-none transition-all duration-300
          ${completed
            ? "bg-white/5 border border-white/10 opacity-60"
            : "bg-white/[0.07] border border-white/[0.12] hover:border-white/20"
          }`}
        style={{ backdropFilter: "blur(20px)" }}
      >
        {/* Gradient accent strip */}
        <div className={`absolute inset-0 opacity-${completed ? "5" : "10"} bg-gradient-to-br ${quest.color} pointer-events-none`} />

        <div className="relative flex items-center gap-3">
          <div className={`flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${quest.color} shadow-lg flex-shrink-0`}>
            <Icon size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{quest.label}</p>
            <p className="text-[11px] text-white/45 truncate">{quest.desc}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs font-bold text-violet-300">+{quest.xp} XP</span>
            {completed
              ? <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Check size={12} className="text-emerald-400" />
                </div>
              : <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center">
                  <ChevronRight size={12} className="text-white/30" />
                </div>
            }
          </div>
        </div>

        {/* Completion shimmer */}
        {completed && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)" }}
          />
        )}
      </motion.div>
    </>
  );
}

// ─────────────────────────────────────────────
// SMART ALARM
// ─────────────────────────────────────────────

function SmartAlarm({ state, dispatch }) {
  const [editMode, setEditMode] = useState(false);
  const { alarmHour, alarmMinute, alarmEnabled } = state;

  // Compute countdown
  const now = new Date();
  const alarmTime = new Date();
  alarmTime.setHours(alarmHour, alarmMinute, 0, 0);
  if (alarmTime <= now) alarmTime.setDate(alarmTime.getDate() + 1);
  const diffMs = alarmTime - now;
  const diffH = Math.floor(diffMs / 3600000);
  const diffM = Math.floor((diffMs % 3600000) / 60000);

  const pad = (n) => String(n).padStart(2, "0");

  const adjustHour = (d) => {
    dispatch({ type: "SET_ALARM_HOUR", value: (alarmHour + d + 24) % 24 });
  };
  const adjustMinute = (d) => {
    dispatch({ type: "SET_ALARM_MINUTE", value: (alarmMinute + d + 60) % 60 });
  };

  return (
    <motion.div variants={scaleIn} className="relative rounded-3xl overflow-hidden p-6"
      style={{ background: "rgba(10,10,20,0.6)", backdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.1)" }}>

      {/* Radial glow */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${alarmEnabled ? "opacity-100" : "opacity-0"}`}
        style={{ background: "radial-gradient(ellipse at 50% -20%, rgba(129,140,248,0.18) 0%, transparent 60%)" }} />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <AlarmClock size={16} className="text-violet-400" />
            <span className="text-xs font-semibold text-white/60 uppercase tracking-widest">Smart Alarm</span>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setEditMode(!editMode)}
              className={`text-xs px-3 py-1 rounded-full border transition-all ${editMode ? "border-violet-400/60 text-violet-300 bg-violet-500/10" : "border-white/15 text-white/40"}`}>
              {editMode ? "Done" : "Edit"}
            </motion.button>
            {/* Toggle */}
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={() => dispatch({ type: "TOGGLE_ALARM" })}
              className={`relative w-12 h-6 rounded-full transition-all duration-300 ${alarmEnabled ? "bg-violet-600" : "bg-white/10"}`}>
              <motion.div
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
                animate={{ left: alarmEnabled ? "calc(100% - 20px)" : "4px" }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              />
            </motion.button>
          </div>
        </div>

        {/* Time Display */}
        <div className="flex items-center justify-center gap-1 mb-2">
          <AnimatePresence mode="wait">
            {editMode ? (
              <motion.div key="edit" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-3">
                {/* Hour adjuster */}
                <div className="flex flex-col items-center gap-1">
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => adjustHour(1)}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                    <ChevronUp size={14} className="text-white" />
                  </motion.button>
                  <span className="text-5xl font-light text-white tabular-nums w-[1.7ch] text-center" style={{ fontFamily: "system-ui" }}>
                    {pad(alarmHour)}
                  </span>
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => adjustHour(-1)}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                    <ChevronDown size={14} className="text-white" />
                  </motion.button>
                </div>

                <span className="text-5xl font-ultralight text-white/30 self-center" style={{ fontFamily: "system-ui" }}>:</span>

                {/* Minute adjuster */}
                <div className="flex flex-col items-center gap-1">
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => adjustMinute(5)}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                    <ChevronUp size={14} className="text-white" />
                  </motion.button>
                  <span className="text-5xl font-light text-white tabular-nums w-[1.7ch] text-center" style={{ fontFamily: "system-ui" }}>
                    {pad(alarmMinute)}
                  </span>
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => adjustMinute(-5)}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                    <ChevronDown size={14} className="text-white" />
                  </motion.button>
                </div>

                <span className="text-lg text-white/50 self-end pb-1 ml-1" style={{ fontFamily: "system-ui" }}>
                  {alarmHour >= 12 ? "PM" : "AM"}
                </span>
              </motion.div>
            ) : (
              <motion.div key="display" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="flex items-baseline gap-2">
                <span className={`text-6xl font-thin tracking-tight transition-colors duration-500 ${alarmEnabled ? "text-white" : "text-white/30"}`}
                  style={{ fontFamily: "system-ui" }}>
                  {pad(alarmHour)}:{pad(alarmMinute)}
                </span>
                <span className={`text-xl font-light transition-colors duration-500 ${alarmEnabled ? "text-white/60" : "text-white/20"}`}
                  style={{ fontFamily: "system-ui" }}>
                  {alarmHour >= 12 ? "PM" : "AM"}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Countdown */}
        <AnimatePresence>
          {alarmEnabled && !editMode && (
            <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-center text-xs text-white/40 mb-5">
              Rings in{" "}
              <span className="text-violet-300 font-semibold">{diffH}h {diffM}m</span>
            </motion.p>
          )}
        </AnimatePresence>

        {/* Alarm info pills */}
        <div className="flex gap-2 justify-center flex-wrap">
          {["Smart Wake", "Vibration", "Sunrise"].map((label) => (
            <span key={label} className="text-[10px] px-3 py-1 rounded-full bg-white/[0.07] border border-white/10 text-white/50 font-medium">
              {label}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// DREAM SCAPES — Sound Machine
// ─────────────────────────────────────────────

function DreamScapes({ state, dispatch }) {
  const { activeSound, isSoundPlaying, soundVolume } = state;
  const activeData = SOUNDS.find((s) => s.id === activeSound);

  const selectSound = (id) => {
    if (activeSound === id) {
      dispatch({ type: "TOGGLE_SOUND_PLAYING" });
    } else {
      dispatch({ type: "SET_ACTIVE_SOUND", id });
    }
  };

  return (
    <div className="space-y-4">
      {/* Sound grid */}
      <div className="grid grid-cols-3 gap-3">
        {SOUNDS.map((sound, i) => {
          const Icon = sound.icon;
          const isActive = activeSound === sound.id;
          return (
            <motion.button
              key={sound.id}
              variants={fadeUp}
              custom={i * 0.5}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => selectSound(sound.id)}
              className="relative rounded-2xl p-4 flex flex-col items-center gap-2 overflow-hidden transition-all duration-300"
              style={{
                background: isActive
                  ? `rgba(${hexToRgb(sound.color)}, 0.18)`
                  : "rgba(255,255,255,0.05)",
                border: isActive
                  ? `1px solid rgba(${hexToRgb(sound.color)}, 0.5)`
                  : "1px solid rgba(255,255,255,0.08)",
                backdropFilter: "blur(20px)",
              }}>

              {/* Wave viz (active only) */}
              {isActive && (
                <div className="absolute inset-0 opacity-30 overflow-hidden rounded-2xl">
                  <AnimatedWave color={sound.waveColor} isPlaying={isSoundPlaying} />
                </div>
              )}

              <div className="relative">
                <Icon size={22} style={{ color: isActive ? sound.color : "rgba(255,255,255,0.45)" }} />
                {isActive && isSoundPlaying && (
                  <motion.div
                    className="absolute -inset-1 rounded-full"
                    style={{ border: `2px solid ${sound.color}40` }}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0, 0.8] }}
                    transition={{ repeat: Infinity, duration: 1.8 }}
                  />
                )}
              </div>
              <span className="relative text-[10px] font-semibold text-center leading-tight"
                style={{ color: isActive ? sound.color : "rgba(255,255,255,0.4)" }}>
                {sound.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Active sound controls */}
      <AnimatePresence>
        {activeSound && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl p-4 flex items-center gap-4"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              {/* Play/Pause */}
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={() => dispatch({ type: "TOGGLE_SOUND_PLAYING" })}
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: activeData?.color + "30", border: `1px solid ${activeData?.color}60` }}>
                {isSoundPlaying
                  ? <Pause size={14} style={{ color: activeData?.color }} />
                  : <Play size={14} style={{ color: activeData?.color }} />
                }
              </motion.button>

              {/* Volume */}
              <div className="flex items-center gap-2 flex-1">
                <VolumeX size={12} className="text-white/30 flex-shrink-0" />
                <div className="flex-1 h-1 bg-white/10 rounded-full relative cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    dispatch({ type: "SET_VOLUME", value: pct });
                  }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: activeData?.color, width: `${soundVolume * 100}%` }}
                    animate={{ width: `${soundVolume * 100}%` }}
                    transition={{ duration: 0.15 }}
                  />
                  <motion.div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-sm"
                    style={{ left: `calc(${soundVolume * 100}% - 6px)` }}
                    animate={{ left: `calc(${soundVolume * 100}% - 6px)` }}
                    transition={{ duration: 0.15 }}
                  />
                </div>
                <Volume2 size={12} className="text-white/30 flex-shrink-0" />
              </div>

              <span className="text-[10px] text-white/30 font-mono flex-shrink-0">
                {Math.round(soundVolume * 100)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper: hex to rgb triplet for rgba usage
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

// ─────────────────────────────────────────────
// LEADERBOARD ROW
// ─────────────────────────────────────────────

function BadgeIcon({ badge }) {
  if (badge === "crown") return <Crown size={13} className="text-amber-400" />;
  if (badge === "shield") return <Shield size={13} className="text-blue-400" />;
  if (badge === "star") return <Star size={13} className="text-violet-400" />;
  if (badge === "flame") return <Flame size={13} className="text-orange-400" />;
  return null;
}

const RANK_COLORS = ["#fbbf24", "#94a3b8", "#cd7c3d", "rgba(255,255,255,0.2)"];

function LeaderboardRow({ entry, index }) {
  const rankColor = RANK_COLORS[Math.min(entry.rank - 1, 3)];

  return (
    <motion.div
      variants={fadeUp}
      custom={index * 0.4}
      className={`flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 hover:bg-white/5
        ${entry.isMe ? "bg-violet-500/10 border border-violet-500/20" : ""}`}
    >
      {/* Rank */}
      <div className="w-7 flex-shrink-0 flex items-center justify-center">
        <span className="text-sm font-bold tabular-nums" style={{ color: rankColor }}>
          {entry.rank <= 3
            ? ["🥇", "🥈", "🥉"][entry.rank - 1]
            : `#${entry.rank}`}
        </span>
      </div>

      {/* Avatar */}
      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
        ${entry.isMe ? "bg-violet-600" : "bg-white/10"} text-white`}>
        {entry.avatar}
      </div>

      {/* Name + streak */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-semibold truncate ${entry.isMe ? "text-violet-300" : "text-white"}`}>
            {entry.name}
          </span>
          {entry.badge && <BadgeIcon badge={entry.badge} />}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <Flame size={9} className="text-orange-400" />
          <span className="text-[10px] text-white/35">{entry.streak} day streak</span>
        </div>
      </div>

      {/* XP */}
      <div className="text-right flex-shrink-0">
        <div className="text-sm font-bold text-white tabular-nums">
          {entry.xp.toLocaleString()}
        </div>
        <div className="text-[10px] text-white/30">XP</div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// BENTO STAT CARD
// ─────────────────────────────────────────────

function StatCard({ label, value, sub, icon: Icon, color, delay = 0, span = 1 }) {
  return (
    <motion.div
      variants={fadeUp}
      custom={delay}
      className={`rounded-3xl p-5 relative overflow-hidden col-span-${span}`}
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(24px)" }}
    >
      <div className="absolute -top-4 -right-4 opacity-10 pointer-events-none">
        <Icon size={72} style={{ color }} />
      </div>
      <div className="relative">
        <div className="flex items-center gap-1.5 mb-3">
          <Icon size={13} style={{ color }} />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-white/40">{label}</span>
        </div>
        <div className="text-3xl font-light text-white mb-1" style={{ fontFamily: "system-ui" }}>{value}</div>
        <div className="text-[11px] text-white/35">{sub}</div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// SECTION HEADER
// ─────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Icon size={15} className="text-violet-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-widest">{title}</h2>
        </div>
        {subtitle && <p className="text-xs text-white/35 ml-5">{subtitle}</p>}
      </div>
      {action && (
        <button className="text-xs text-violet-400 hover:text-violet-300 transition-colors font-medium flex items-center gap-1">
          {action} <ChevronRight size={11} />
        </button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// GLASS PANEL WRAPPER
// ─────────────────────────────────────────────

function GlassPanel({ children, className = "", delay = 0 }) {
  return (
    <motion.section
      variants={fadeUp}
      custom={delay}
      className={`rounded-3xl p-6 ${className}`}
      style={{ background: "rgba(12,12,20,0.55)", backdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      {children}
    </motion.section>
  );
}

// ─────────────────────────────────────────────
// NAVIGATION BAR
// ─────────────────────────────────────────────

function NavBar({ state }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <motion.nav
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className="sticky top-0 z-40 flex items-center justify-between px-6 py-3 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(0,0,0,0.75)" : "transparent",
        backdropFilter: scrolled ? "blur(40px) saturate(1.8)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.08)" : "1px solid transparent",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-800 flex items-center justify-center shadow-lg">
          <Moon size={13} className="text-white" />
        </div>
        <span className="text-base font-semibold text-white tracking-tight" style={{ fontFamily: "system-ui" }}>
          Somnus
        </span>
      </div>

      {/* Level + Avatar */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:block">
          <XpBar xp={state.xp} level={state.level} />
        </div>
        <motion.div
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 flex items-center justify-center cursor-pointer shadow-lg"
        >
          <User size={14} className="text-white" />
        </motion.div>
      </div>
    </motion.nav>
  );
}

// ─────────────────────────────────────────────
// HERO SECTION
// ─────────────────────────────────────────────

function HeroSection({ state }) {
  const avgQuality = Math.round(SLEEP_DATA.reduce((s, d) => s + d.quality, 0) / SLEEP_DATA.length);
  const avgHours = (SLEEP_DATA.reduce((s, d) => s + d.hours, 0) / SLEEP_DATA.length).toFixed(1);

  return (
    <div className="px-4 pt-4 pb-6">
      {/* Greeting */}
      <motion.div
        variants={fadeUp}
        className="mb-6"
      >
        <p className="text-sm text-white/40 font-medium mb-1">Good evening ✦</p>
        <h1 className="text-4xl font-thin text-white leading-none tracking-tight" style={{ fontFamily: "system-ui" }}>
          You're a<br />
          <span className="font-semibold bg-gradient-to-r from-violet-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
            Sleep Champion
          </span>
        </h1>
      </motion.div>

      {/* Bento Grid */}
      <motion.div
        variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
        className="grid grid-cols-2 gap-3"
      >
        <StatCard label="Sleep Score" value={`${avgQuality}%`} sub="↑ 4% vs last week" icon={Activity} color="#818cf8" delay={0} />
        <StatCard label="Avg Duration" value={`${avgHours}h`} sub="Optimal range" icon={Clock} color="#34d399" delay={1} />
        <StatCard label="Streak" value={`${state.streakDays}d`} sub="Personal best!" icon={Flame} color="#fb923c" delay={2} />
        <StatCard label="Level" value={`Lv ${state.level}`} sub={`${state.xp} XP total`} icon={Trophy} color="#fbbf24" delay={3} />
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────

export default function Somnus() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const containerRef = useRef(null);

  // Stagger children on mount
  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } },
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen"
      style={{
        background: "radial-gradient(ellipse at 20% 0%, rgba(109,40,217,0.18) 0%, transparent 50%), radial-gradient(ellipse at 80% 100%, rgba(59,130,246,0.12) 0%, transparent 50%), #000000",
        fontFamily: "system-ui, -apple-system, SF Pro Display, sans-serif",
      }}
    >
      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute w-96 h-96 rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #7c3aed, transparent)", top: "-10%", left: "-10%" }}
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-80 h-80 rounded-full opacity-[0.05]"
          style={{ background: "radial-gradient(circle, #2563eb, transparent)", bottom: "5%", right: "-5%" }}
          animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }}
        />
      </div>

      {/* Nav */}
      <NavBar state={state} />

      {/* Main content */}
      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative max-w-lg mx-auto pb-12"
      >
        {/* ── HERO ── */}
        <HeroSection state={state} />

        <div className="px-4 space-y-5">
          {/* ── SLEEP GRAPH ── */}
          <GlassPanel delay={1}>
            <SectionHeader icon={BarChart3} title="Sleep Quality" subtitle="7-day overview" action="Details" />
            <SleepGraph data={SLEEP_DATA} />
            <div className="flex justify-around mt-4">
              {[
                { label: "Deep Sleep", value: "1h 52m", color: "#818cf8" },
                { label: "REM", value: "2h 14m", color: "#34d399" },
                { label: "Light", value: "3h 24m", color: "#fb923c" },
              ].map(({ label, value, color }) => (
                <div key={label} className="text-center">
                  <div className="text-sm font-semibold text-white" style={{ color }}>{value}</div>
                  <div className="text-[10px] text-white/35 mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </GlassPanel>

          {/* ── SMART ALARM ── */}
          <motion.div variants={fadeUp} custom={2}>
            <SectionHeader icon={AlarmClock} title="Smart Alarm" subtitle="Wakes you in your lightest sleep" />
            <SmartAlarm state={state} dispatch={dispatch} />
          </motion.div>

          {/* ── QUESTS ── */}
          <GlassPanel delay={3}>
            <SectionHeader icon={Target} title="Daily Quests" subtitle="Complete challenges to earn XP" action="All quests" />

            {/* XP bar for current session */}
            <div className="mb-5">
              <XpBar xp={state.xp} level={state.level} />
            </div>

            <motion.div
              variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
              className="space-y-2.5"
            >
              {QUESTS.map((q) => (
                <QuestCard
                  key={q.id}
                  quest={q}
                  completed={state.completedQuests.includes(q.id)}
                  onComplete={(id, xp) => dispatch({ type: "COMPLETE_QUEST", id, xp })}
                />
              ))}
            </motion.div>

            {/* Completion summary */}
            <motion.div
              className="mt-4 pt-4 border-t border-white/[0.06] flex items-center justify-between"
            >
              <span className="text-xs text-white/35">
                {state.completedQuests.length} / {QUESTS.length} completed
              </span>
              <div className="flex gap-1">
                {QUESTS.map((q) => (
                  <div
                    key={q.id}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${state.completedQuests.includes(q.id) ? "bg-violet-400" : "bg-white/15"}`}
                  />
                ))}
              </div>
            </motion.div>
          </GlassPanel>

          {/* ── DREAMSCAPES ── */}
          <GlassPanel delay={4}>
            <SectionHeader icon={Headphones} title="Dream Scapes" subtitle="AI ambient sleep soundscapes" action="Explore" />
            <DreamScapes state={state} dispatch={dispatch} />
          </GlassPanel>

          {/* ── LEADERBOARD ── */}
          <GlassPanel delay={5}>
            <SectionHeader icon={Trophy} title="Sleep Kings" subtitle="This week's top sleepers" action="Full board" />
            <motion.div
              variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
              className="space-y-1"
            >
              {LEADERBOARD.map((entry, i) => (
                <LeaderboardRow key={entry.rank} entry={entry} index={i} />
              ))}
            </motion.div>
          </GlassPanel>

          {/* ── FOOTER TIPS ── */}
          <motion.div variants={fadeUp} custom={6}>
            <div className="rounded-3xl p-5 flex gap-4 items-start"
              style={{ background: "linear-gradient(135deg, rgba(109,40,217,0.2), rgba(37,99,235,0.15))", border: "1px solid rgba(129,140,248,0.25)" }}>
              <div className="w-9 h-9 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Sparkles size={16} className="text-violet-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white mb-1">Tonight's AI Tip</p>
                <p className="text-xs text-white/50 leading-relaxed">
                  Your deep sleep peaks between 12–2 AM based on your pattern.
                  Try to be asleep by 11:30 PM for optimal recovery tonight.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.main>
    </div>
  );
}