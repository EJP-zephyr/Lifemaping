import { useState, useEffect, useCallback } from "react";

// ─── Colour palette ────────────────────────────────────────────────────────────
const THEME_COLORS = {
  career:  { primary: "#6C63FF", light: "#EDE9FF", dark: "#3D35D1", text: "#6C63FF" },
  travel:  { primary: "#00B894", light: "#D4F5EC", dark: "#007D65", text: "#00B894" },
  personal:{ primary: "#E17055", light: "#FDEEE9", dark: "#B85A3F", text: "#E17055" },
  health:  { primary: "#0984E3", light: "#D6ECFC", dark: "#0668B5", text: "#0984E3" },
  love:    { primary: "#E84393", light: "#FDE5F1", dark: "#C0186A", text: "#E84393" },
  world:   { primary: "#FDCB6E", light: "#FFF8E1", dark: "#C99A3A", text: "#9B6D00" },
};

const CATEGORY_ICONS = {
  career:   "💼",
  travel:   "✈️",
  personal: "⭐",
  health:   "💚",
  love:     "❤️",
  world:    "🌍",
};

const WORLD_EVENTS = {
  2000: "Y2K turns to relief worldwide",
  2001: "9/11 reshapes global security",
  2003: "SARS spreads globally",
  2004: "Facebook launches at Harvard",
  2005: "YouTube changes video forever",
  2007: "iPhone launches, changing everything",
  2008: "Global financial crisis hits",
  2009: "Bitcoin enters the world",
  2010: "Arab Spring begins",
  2011: "Social media connects billions",
  2012: "Curiosity lands on Mars",
  2013: "Snowden reveals NSA surveillance",
  2014: "Ice Bucket Challenge goes viral",
  2015: "Paris climate accord signed",
  2016: "Brexit vote shocks the world",
  2017: "#MeToo movement goes global",
  2018: "GDPR redefines data privacy",
  2019: "Climate strikes sweep the globe",
  2020: "COVID-19 pandemic begins",
  2021: "COVID vaccines roll out globally",
  2022: "Russia invades Ukraine",
  2023: "AI revolution takes hold",
  2024: "Global elections reshape politics",
  2025: "AGI conversation dominates discourse",
};

const DEMO_MILESTONES = [
  { id: "1", year: 2005, month: 9, title: "Started High School", category: "personal", description: "First day at Jefferson High. Nervous but excited about what lay ahead.", emoji: "🏫", emotion: 65 },
  { id: "2", year: 2008, month: 6, title: "Family Trip to Paris", category: "travel", description: "First time abroad. Fell in love with the Eiffel Tower at night.", emoji: "🗼", emotion: 90 },
  { id: "3", year: 2009, month: 9, title: "University Begins", category: "career", description: "Computer Science at state university. The beginning of everything.", emoji: "🎓", emotion: 80 },
  { id: "4", year: 2011, month: 3, title: "First Relationship", category: "love", description: "Met someone special at the campus library. Life felt luminous.", emoji: "💫", emotion: 95 },
  { id: "5", year: 2013, month: 5, title: "Graduated University", category: "career", description: "Four years of code, coffee, and growth. Ready for the world.", emoji: "🏆", emotion: 85 },
  { id: "6", year: 2014, month: 2, title: "First Job Offer", category: "career", description: "Junior developer at a startup. Terrifying and thrilling all at once.", emoji: "💼", emotion: 88 },
  { id: "7", year: 2016, month: 8, title: "Solo Backpacking Asia", category: "travel", description: "Three months across Vietnam, Thailand, Japan. Forever changed.", emoji: "🌏", emotion: 98 },
  { id: "8", year: 2018, month: 11, title: "Promoted to Senior Dev", category: "career", description: "Five years of work crystallized into a new title and responsibility.", emoji: "📈", emotion: 82 },
  { id: "9", year: 2020, month: 3, title: "Pandemic Lockdown", category: "health", description: "World paused. Reconnected with myself during the silence.", emoji: "🏠", emotion: 40 },
  { id: "10", year: 2021, month: 7, title: "Launched Own Project", category: "career", description: "Built and shipped my first indie app. 1000 users in a week.", emoji: "🚀", emotion: 92 },
  { id: "11", year: 2022, month: 4, title: "Got Engaged", category: "love", description: "Said yes on a mountaintop. Most beautiful day of my life.", emoji: "💍", emotion: 100 },
  { id: "12", year: 2023, month: 9, title: "Moved to New City", category: "travel", description: "Big leap to a new place. New chapter, new skyline.", emoji: "🌆", emotion: 75 },
];

// ─── Utility ──────────────────────────────────────────────────────────────────
const generateId = () => Math.random().toString(36).slice(2, 9);

function getEmotionLabel(v) {
  if (v >= 90) return "Euphoric";
  if (v >= 75) return "Joyful";
  if (v >= 60) return "Content";
  if (v >= 45) return "Neutral";
  if (v >= 30) return "Bittersweet";
  return "Challenging";
}

function getEmotionColor(v) {
  if (v >= 90) return "#6C63FF";
  if (v >= 75) return "#00B894";
  if (v >= 60) return "#0984E3";
  if (v >= 45) return "#FDCB6E";
  if (v >= 30) return "#E17055";
  return "#E84393";
}

// ─── AI via Anthropic API ─────────────────────────────────────────────────────
async function getAIInsight(milestone, allMilestones) {
  const context = allMilestones
    .filter(m => m.id !== milestone.id)
    .map(m => `${m.year}: ${m.title} (${m.category})`)
    .join(", ");

  const worldEvent = WORLD_EVENTS[milestone.year] || `global events in ${milestone.year}`;

  const prompt = `You're a wise, warm life narrator. For this personal milestone:
"${milestone.title}" (${milestone.year}, ${milestone.category} category)
Description: "${milestone.description}"
World context: "${worldEvent}"
Other life events: ${context || "none yet"}

Write a SHORT 2-sentence insight (max 60 words total) that:
1. Connects this moment to the world event of that year
2. Reveals a pattern or emotional truth about this person's journey

Be poetic but grounded. No generic advice. Make it feel personal and surprising.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 150,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await response.json();
    return data.content?.[0]?.text || "A moment that quietly shaped everything that followed.";
  } catch {
    return "A moment that quietly shaped everything that followed.";
  }
}

async function getLifeNarrative(milestones) {
  if (!milestones.length) return "";
  const summary = milestones
    .sort((a, b) => a.year - b.year)
    .map(m => `${m.year}: ${m.title} (${m.category}, emotion: ${m.emotion}/100)`)
    .join("\n");

  const prompt = `You're a brilliant biographer. Looking at these life milestones:
${summary}

Write a SHORT 3-sentence overarching narrative (max 80 words) that:
1. Identifies the dominant emotional arc of this life so far
2. Notes an unexpected pattern or connection across different categories
3. Ends with what this journey seems to be building toward

Be specific, insightful, and poetic. Avoid clichés.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 150,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await response.json();
    return data.content?.[0]?.text || "";
  } catch {
    return "";
  }
}

// ─── Components ───────────────────────────────────────────────────────────────

function EmotionLine({ milestones }) {
  const sorted = [...milestones].sort((a, b) => a.year - b.year || a.month - b.month);
  if (sorted.length < 2) return null;
  const W = 600, H = 80, PAD = 20;
  const minY = sorted[0].year, maxY = sorted[sorted.length - 1].year;
  const xOf = m => PAD + ((m.year - minY) / Math.max(1, maxY - minY)) * (W - PAD * 2);
  const yOf = m => H - PAD - ((m.emotion / 100) * (H - PAD * 2));
  const pts = sorted.map(m => `${xOf(m)},${yOf(m)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 80, overflow: "visible" }}>
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6C63FF" />
          <stop offset="50%" stopColor="#00B894" />
          <stop offset="100%" stopColor="#E84393" />
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke="url(#lineGrad)" strokeWidth="2" strokeLinejoin="round" />
      {sorted.map((m, i) => (
        <circle
          key={m.id}
          cx={xOf(m)} cy={yOf(m)} r={5}
          fill={getEmotionColor(m.emotion)}
          stroke="white" strokeWidth="2"
        />
      ))}
    </svg>
  );
}

function MilestoneCard({ milestone, onClick, isActive, onDelete }) {
  const cat = THEME_COLORS[milestone.category] || THEME_COLORS.personal;
  const worldEvent = WORLD_EVENTS[milestone.year];

  return (
    <div
      onClick={onClick}
      style={{
        background: isActive ? cat.light : "white",
        border: `1.5px solid ${isActive ? cat.primary : "#E8E8E8"}`,
        borderRadius: 16,
        padding: "16px 18px",
        cursor: "pointer",
        transition: "all 0.2s ease",
        transform: isActive ? "scale(1.01)" : "scale(1)",
        boxShadow: isActive ? `0 4px 20px ${cat.primary}30` : "0 1px 6px rgba(0,0,0,0.06)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, width: 4, height: "100%", background: cat.primary, borderRadius: "4px 0 0 4px" }} />
      <div style={{ marginLeft: 8 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>{milestone.emoji || CATEGORY_ICONS[milestone.category]}</span>
            <span style={{ fontWeight: 600, fontSize: 15, color: "#1a1a2e" }}>{milestone.title}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: cat.text, background: cat.light, padding: "2px 8px", borderRadius: 20, fontWeight: 500 }}>
              {milestone.year}
            </span>
            <button
              onClick={e => { e.stopPropagation(); onDelete(milestone.id); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 14, padding: "2px 4px", borderRadius: 4, lineHeight: 1 }}
            >×</button>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "#666", lineHeight: 1.5, marginBottom: 8 }}>{milestone.description}</p>
        {worldEvent && (
          <div style={{ fontSize: 11, color: "#999", background: "#F8F8F8", borderRadius: 8, padding: "4px 8px", display: "inline-flex", alignItems: "center", gap: 4 }}>
            <span>🌐</span> {worldEvent}
          </div>
        )}
        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ flex: 1, height: 4, background: "#F0F0F0", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ width: `${milestone.emotion}%`, height: "100%", background: getEmotionColor(milestone.emotion), borderRadius: 2, transition: "width 0.3s" }} />
          </div>
          <span style={{ fontSize: 11, color: "#999", whiteSpace: "nowrap" }}>{getEmotionLabel(milestone.emotion)}</span>
        </div>
      </div>
    </div>
  );
}

function InsightPanel({ milestone, loading, insight }) {
  const cat = THEME_COLORS[milestone.category] || THEME_COLORS.personal;
  const worldEvent = WORLD_EVENTS[milestone.year];

  return (
    <div style={{
      background: "white",
      borderRadius: 20,
      padding: "24px",
      border: `1px solid ${cat.primary}30`,
      boxShadow: `0 8px 32px ${cat.primary}15`,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 20 }}>
        <div style={{
          width: 60, height: 60, borderRadius: 16,
          background: `linear-gradient(135deg, ${cat.primary}, ${cat.dark})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 28, flexShrink: 0,
          boxShadow: `0 4px 16px ${cat.primary}40`,
        }}>
          {milestone.emoji || CATEGORY_ICONS[milestone.category]}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: "0 0 4px", fontSize: 20, color: "#1a1a2e", fontWeight: 700 }}>{milestone.title}</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, background: cat.light, color: cat.text, padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>
              {CATEGORY_ICONS[milestone.category]} {milestone.category}
            </span>
            <span style={{ fontSize: 12, background: "#F8F8F8", color: "#666", padding: "3px 10px", borderRadius: 20 }}>
              📅 {milestone.year}{milestone.month ? `/${String(milestone.month).padStart(2, "0")}` : ""}
            </span>
            <span style={{ fontSize: 12, background: getEmotionColor(milestone.emotion) + "20", color: getEmotionColor(milestone.emotion), padding: "3px 10px", borderRadius: 20, fontWeight: 500 }}>
              {getEmotionLabel(milestone.emotion)}
            </span>
          </div>
        </div>
      </div>

      <p style={{ margin: "0 0 16px", color: "#444", lineHeight: 1.7, fontSize: 14 }}>{milestone.description}</p>

      {worldEvent && (
        <div style={{ background: "#F8F8FF", borderRadius: 12, padding: "12px 16px", marginBottom: 16, borderLeft: `3px solid #6C63FF` }}>
          <div style={{ fontSize: 11, color: "#6C63FF", fontWeight: 600, marginBottom: 4, letterSpacing: "0.05em", textTransform: "uppercase" }}>World Stage · {milestone.year}</div>
          <p style={{ margin: 0, fontSize: 13, color: "#555", lineHeight: 1.5 }}>{worldEvent}</p>
        </div>
      )}

      <div style={{
        background: loading ? "#F8F8F8" : `linear-gradient(135deg, ${cat.primary}10, ${cat.light})`,
        borderRadius: 12, padding: "14px 16px",
        border: `1px solid ${cat.primary}20`,
        minHeight: 64,
      }}>
        <div style={{ fontSize: 11, color: cat.text, fontWeight: 600, marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>✨ AI Narrative Insight</div>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", gap: 4 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: 3,
                  background: cat.primary,
                  animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
            <span style={{ fontSize: 12, color: "#999" }}>Weaving your narrative…</span>
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: "#444", lineHeight: 1.7, fontStyle: "italic" }}>
            {insight || "Click a milestone to generate your narrative insight."}
          </p>
        )}
      </div>
    </div>
  );
}

function AddMilestoneForm({ onAdd, onClose }) {
  const [form, setForm] = useState({
    title: "", year: new Date().getFullYear(), month: 1, category: "personal",
    description: "", emoji: "", emotion: 75,
  });

  const emojis = ["⭐", "🚀", "💼", "✈️", "❤️", "🎓", "🏆", "💫", "🌟", "🎯", "🌺", "🎭", "🏠", "💡", "🌍"];
  const set = k => v => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onAdd({ ...form, id: generateId(), year: Number(form.year), month: Number(form.month), emotion: Number(form.emotion) });
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "white", borderRadius: 24, padding: "28px", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, color: "#1a1a2e", fontWeight: 700 }}>Add Milestone</h2>
          <button onClick={onClose} style={{ background: "#F0F0F0", border: "none", borderRadius: 10, width: 32, height: 32, cursor: "pointer", fontSize: 16, color: "#666" }}>×</button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Title *</label>
          <input value={form.title} onChange={e => set("title")(e.target.value)} placeholder="What happened?" style={inputStyle} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Year</label>
            <input type="number" value={form.year} onChange={e => set("year")(e.target.value)} min="1900" max="2025" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Month</label>
            <select value={form.month} onChange={e => set("month")(e.target.value)} style={inputStyle}>
              {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Category</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {Object.keys(THEME_COLORS).filter(c => c !== "world").map(cat => {
              const c = THEME_COLORS[cat];
              return (
                <button key={cat} onClick={() => set("category")(cat)} style={{
                  padding: "6px 14px", borderRadius: 20, border: `1.5px solid ${form.category === cat ? c.primary : "#E0E0E0"}`,
                  background: form.category === cat ? c.light : "white",
                  color: form.category === cat ? c.text : "#666",
                  cursor: "pointer", fontSize: 13, fontWeight: form.category === cat ? 600 : 400,
                  transition: "all 0.15s",
                }}>
                  {CATEGORY_ICONS[cat]} {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Description</label>
          <textarea value={form.description} onChange={e => set("description")(e.target.value)} placeholder="Tell the story…" rows={3} style={{ ...inputStyle, resize: "vertical" }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Pick an Emoji</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {emojis.map(e => (
              <button key={e} onClick={() => set("emoji")(e)} style={{
                fontSize: 22, padding: "6px", borderRadius: 10, border: `1.5px solid ${form.emoji === e ? "#6C63FF" : "#E0E0E0"}`,
                background: form.emoji === e ? "#EDE9FF" : "white", cursor: "pointer",
              }}>{e}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Emotional Intensity: {getEmotionLabel(form.emotion)} ({form.emotion})</label>
          <input type="range" min="0" max="100" step="5" value={form.emotion} onChange={e => set("emotion")(e.target.value)} style={{ width: "100%", accentColor: getEmotionColor(form.emotion) }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#aaa", marginTop: 2 }}>
            <span>Challenging</span><span>Neutral</span><span>Euphoric</span>
          </div>
        </div>

        <button onClick={handleSubmit} style={{
          width: "100%", padding: "14px", borderRadius: 14, border: "none",
          background: "linear-gradient(135deg, #6C63FF, #E17055)",
          color: "white", fontWeight: 700, fontSize: 16, cursor: "pointer",
          boxShadow: "0 4px 20px rgba(108,99,255,0.4)",
          transition: "transform 0.15s, box-shadow 0.15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.02)"; e.currentTarget.style.boxShadow = "0 6px 28px rgba(108,99,255,0.5)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(108,99,255,0.4)"; }}
        >
          ✨ Add to My LifeMap
        </button>
      </div>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: 12, fontWeight: 600, color: "#555", marginBottom: 6, letterSpacing: "0.04em", textTransform: "uppercase" };
const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E0E0E0", fontSize: 14, color: "#1a1a2e", outline: "none", boxSizing: "border-box", background: "white", fontFamily: "inherit" };

function ProfileSetup({ onComplete }) {
  const [name, setName] = useState("");
  const [birthYear, setBirthYear] = useState(1990);
  const [theme, setTheme] = useState("career");
  const themes = ["career", "travel", "personal", "health", "love"];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.3} 50%{opacity:0.8} }
        .star { position:absolute; border-radius:50%; background:white; animation:pulse 2s ease-in-out infinite; }
      `}</style>
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {Array.from({ length: 50 }).map((_, i) => (
          <div key={i} className="star" style={{
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            width: Math.random() * 3 + 1, height: Math.random() * 3 + 1,
            animationDelay: `${Math.random() * 4}s`, animationDuration: `${2 + Math.random() * 3}s`,
          }} />
        ))}
      </div>

      <div style={{ width: "100%", maxWidth: 500, animation: "fadeUp 0.6s ease forwards" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 64, marginBottom: 16, animation: "float 3s ease-in-out infinite" }}>🗺️</div>
          <h1 style={{ color: "white", fontSize: 40, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.02em" }}>LifeMap</h1>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 16, margin: 0 }}>Your story, beautifully mapped</p>
        </div>

        <div style={{ background: "rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", borderRadius: 24, padding: "32px", border: "1px solid rgba(255,255,255,0.15)" }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ ...labelStyle, color: "rgba(255,255,255,0.7)" }}>Your Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="What should we call you?" style={{ ...inputStyle, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white", placeholder: "rgba(255,255,255,0.3)" }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ ...labelStyle, color: "rgba(255,255,255,0.7)" }}>Birth Year</label>
            <input type="number" value={birthYear} onChange={e => setBirthYear(Number(e.target.value))} min="1930" max="2010" style={{ ...inputStyle, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white" }} />
          </div>
          <div style={{ marginBottom: 28 }}>
            <label style={{ ...labelStyle, color: "rgba(255,255,255,0.7)" }}>Primary Focus</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {themes.map(t => {
                const c = THEME_COLORS[t];
                return (
                  <button key={t} onClick={() => setTheme(t)} style={{
                    padding: "8px 16px", borderRadius: 20,
                    border: `1.5px solid ${theme === t ? c.primary : "rgba(255,255,255,0.2)"}`,
                    background: theme === t ? c.primary : "rgba(255,255,255,0.05)",
                    color: theme === t ? "white" : "rgba(255,255,255,0.7)",
                    cursor: "pointer", fontSize: 14, fontWeight: theme === t ? 600 : 400,
                    transition: "all 0.2s",
                  }}>
                    {CATEGORY_ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => name.trim() && onComplete({ name: name.trim(), birthYear, primaryTheme: theme })}
            disabled={!name.trim()}
            style={{
              width: "100%", padding: "16px", borderRadius: 16, border: "none",
              background: name.trim() ? "linear-gradient(135deg, #6C63FF, #E84393)" : "rgba(255,255,255,0.1)",
              color: "white", fontWeight: 700, fontSize: 17, cursor: name.trim() ? "pointer" : "not-allowed",
              boxShadow: name.trim() ? "0 4px 24px rgba(108,99,255,0.6)" : "none",
              transition: "all 0.2s",
            }}
          >
            Begin My Story →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [profile, setProfile] = useState(null);
  const [milestones, setMilestones] = useState(DEMO_MILESTONES);
  const [activeMilestone, setActiveMilestone] = useState(null);
  const [insights, setInsights] = useState({});
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeView, setActiveView] = useState("timeline"); // timeline | grid | arc
  const [filterCategory, setFilterCategory] = useState("all");
  const [lifeNarrative, setLifeNarrative] = useState("");
  const [narrativeLoading, setNarrativeLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const sorted = [...milestones]
    .filter(m => filterCategory === "all" || m.category === filterCategory)
    .sort((a, b) => a.year - b.year || a.month - b.month);

  // Fetch AI insight when a milestone is selected
  useEffect(() => {
    if (!activeMilestone) return;
    if (insights[activeMilestone.id]) return;
    setLoadingInsight(true);
    getAIInsight(activeMilestone, milestones).then(text => {
      setInsights(p => ({ ...p, [activeMilestone.id]: text }));
      setLoadingInsight(false);
    });
  }, [activeMilestone, insights, milestones]);

  const fetchNarrative = useCallback(async () => {
    if (milestones.length < 3) return;
    setNarrativeLoading(true);
    const text = await getLifeNarrative(milestones);
    setLifeNarrative(text);
    setNarrativeLoading(false);
  }, [milestones]);

  const handleSelectMilestone = m => {
    setActiveMilestone(p => p?.id === m.id ? null : m);
  };

  const handleAddMilestone = m => {
    setMilestones(p => [...p, m]);
    setActiveMilestone(m);
  };

  const handleDelete = id => {
    setMilestones(p => p.filter(m => m.id !== id));
    if (activeMilestone?.id === id) setActiveMilestone(null);
  };

  // Stats
  const yearRange = sorted.length ? `${sorted[0].year} – ${sorted[sorted.length - 1].year}` : "–";
  const avgEmotion = sorted.length ? Math.round(sorted.reduce((s, m) => s + m.emotion, 0) / sorted.length) : 0;

  if (!profile) return <ProfileSetup onComplete={setProfile} />;

  return (
    <div style={{ minHeight: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#F7F8FC", color: "#1a1a2e" }}>
      <style>{`
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #D0D0D0; border-radius: 3px; }
        input::placeholder { color: #bbb; }
        textarea { font-family: inherit; }
      `}</style>

      {/* ── HEADER ── */}
      <header style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #302b63 100%)",
        padding: "0 24px",
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 2px 20px rgba(0,0,0,0.3)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => setSidebarOpen(p => !p)} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, width: 36, height: 36, cursor: "pointer", color: "white", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
            ☰
          </button>
          <span style={{ fontSize: 22, fontWeight: 800, color: "white", letterSpacing: "-0.02em" }}>🗺️ LifeMap</span>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", display: window.innerWidth > 600 ? "block" : "none" }}>– {profile.name}'s Story</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* View toggle */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: 3, gap: 2 }}>
            {[["timeline", "⏱"], ["grid", "⊞"], ["arc", "📈"]].map(([v, icon]) => (
              <button key={v} onClick={() => setActiveView(v)} style={{
                padding: "5px 12px", borderRadius: 8, border: "none",
                background: activeView === v ? "rgba(255,255,255,0.2)" : "transparent",
                color: "white", cursor: "pointer", fontSize: 13, fontWeight: activeView === v ? 600 : 400,
              }}>{icon} {v.charAt(0).toUpperCase() + v.slice(1)}</button>
            ))}
          </div>

          <button onClick={() => setShowAddForm(true)} style={{
            background: "linear-gradient(135deg, #6C63FF, #E17055)",
            border: "none", borderRadius: 12, padding: "8px 16px",
            color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer",
            boxShadow: "0 2px 12px rgba(108,99,255,0.5)",
          }}>+ Add</button>
        </div>
      </header>

      <div style={{ display: "flex", height: "calc(100vh - 64px)", overflow: "hidden" }}>

        {/* ── SIDEBAR ── */}
        <aside style={{
          width: sidebarOpen ? 320 : 0,
          minWidth: sidebarOpen ? 320 : 0,
          transition: "all 0.3s ease",
          overflow: "hidden",
          background: "white",
          borderRight: "1px solid #F0F0F0",
          display: "flex", flexDirection: "column",
        }}>
          <div style={{ padding: "20px", flex: 1, overflowY: "auto" }}>

            {/* Stats bar */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
              {[
                { label: "Milestones", value: milestones.length, icon: "📍" },
                { label: "Years", value: yearRange, icon: "📅" },
                { label: "Avg. Mood", value: `${avgEmotion}%`, icon: "💫" },
              ].map(s => (
                <div key={s.label} style={{ background: "#F8F8FE", borderRadius: 12, padding: "10px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, marginBottom: 2 }}>{s.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a2e" }}>{s.value}</div>
                  <div style={{ fontSize: 10, color: "#999", marginTop: 1 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Emotion arc */}
            {sorted.length >= 2 && (
              <div style={{ background: "#F8F8FE", borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#888", marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Emotion Arc</div>
                <EmotionLine milestones={sorted} />
              </div>
            )}

            {/* AI Life Narrative */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#888", letterSpacing: "0.05em", textTransform: "uppercase" }}>✨ Your Story</div>
                <button onClick={fetchNarrative} disabled={narrativeLoading || milestones.length < 3} style={{
                  fontSize: 11, color: "#6C63FF", background: "#EDE9FF", border: "none", borderRadius: 8, padding: "4px 10px", cursor: "pointer", fontWeight: 600,
                  opacity: milestones.length < 3 ? 0.4 : 1,
                }}>
                  {narrativeLoading ? "…" : "Generate"}
                </button>
              </div>
              <div style={{ background: "#F8F8FE", borderRadius: 12, padding: "12px 14px", minHeight: 60 }}>
                {narrativeLoading ? (
                  <div style={{ display: "flex", gap: 4, justifyContent: "center", paddingTop: 12 }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: "#6C63FF", animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
                  </div>
                ) : lifeNarrative ? (
                  <p style={{ margin: 0, fontSize: 12, color: "#555", lineHeight: 1.7, fontStyle: "italic" }}>{lifeNarrative}</p>
                ) : (
                  <p style={{ margin: 0, fontSize: 12, color: "#bbb", fontStyle: "italic" }}>Add 3+ milestones then click Generate</p>
                )}
              </div>
            </div>

            {/* Filter */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#888", marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Filter</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <button onClick={() => setFilterCategory("all")} style={{
                  padding: "4px 12px", borderRadius: 16, border: `1.5px solid ${filterCategory === "all" ? "#1a1a2e" : "#E0E0E0"}`,
                  background: filterCategory === "all" ? "#1a1a2e" : "white",
                  color: filterCategory === "all" ? "white" : "#666",
                  cursor: "pointer", fontSize: 12, fontWeight: 600,
                }}>All ({milestones.length})</button>
                {Object.keys(THEME_COLORS).filter(c => c !== "world").map(cat => {
                  const count = milestones.filter(m => m.category === cat).length;
                  if (!count) return null;
                  const c = THEME_COLORS[cat];
                  return (
                    <button key={cat} onClick={() => setFilterCategory(cat)} style={{
                      padding: "4px 12px", borderRadius: 16,
                      border: `1.5px solid ${filterCategory === cat ? c.primary : "#E0E0E0"}`,
                      background: filterCategory === cat ? c.light : "white",
                      color: filterCategory === cat ? c.text : "#666",
                      cursor: "pointer", fontSize: 12, fontWeight: filterCategory === cat ? 600 : 400,
                    }}>{CATEGORY_ICONS[cat]} {count}</button>
                  );
                })}
              </div>
            </div>

            {/* Milestone list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sorted.map((m, i) => (
                <div key={m.id} style={{ animation: `slideIn 0.3s ease ${i * 0.05}s both` }}>
                  <MilestoneCard
                    milestone={m}
                    onClick={() => handleSelectMilestone(m)}
                    isActive={activeMilestone?.id === m.id}
                    onDelete={handleDelete}
                  />
                </div>
              ))}
              {sorted.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "#ccc" }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
                  <p style={{ margin: 0, fontSize: 14 }}>No milestones yet. Add your first one!</p>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* ── MAIN CANVAS ── */}
        <main style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>

          {/* ─ TIMELINE VIEW ─ */}
          {activeView === "timeline" && (
            <TimelineView milestones={sorted} activeMilestone={activeMilestone} onSelect={handleSelectMilestone} />
          )}

          {/* ─ GRID VIEW ─ */}
          {activeView === "grid" && (
            <GridView milestones={sorted} activeMilestone={activeMilestone} onSelect={handleSelectMilestone} onDelete={handleDelete} />
          )}

          {/* ─ ARC VIEW ─ */}
          {activeView === "arc" && (
            <ArcView milestones={sorted} activeMilestone={activeMilestone} onSelect={handleSelectMilestone} />
          )}

          {/* Insight Panel (shown when a milestone is selected) */}
          {activeMilestone && (
            <div style={{ animation: "scaleIn 0.3s ease" }}>
              <InsightPanel
                milestone={activeMilestone}
                loading={loadingInsight}
                insight={insights[activeMilestone.id]}
              />
            </div>
          )}

          {/* Empty state */}
          {sorted.length === 0 && !activeMilestone && (
            <div style={{ textAlign: "center", padding: "80px 20px" }}>
              <div style={{ fontSize: 80, marginBottom: 20 }}>🗺️</div>
              <h2 style={{ fontSize: 28, fontWeight: 700, color: "#1a1a2e", margin: "0 0 12px" }}>Your story awaits</h2>
              <p style={{ color: "#888", fontSize: 16, maxWidth: 400, margin: "0 auto 24px" }}>Add milestones from your life and watch your narrative unfold with AI-powered insights.</p>
              <button onClick={() => setShowAddForm(true)} style={{
                padding: "14px 32px", borderRadius: 16, border: "none",
                background: "linear-gradient(135deg, #6C63FF, #E17055)",
                color: "white", fontWeight: 700, fontSize: 17, cursor: "pointer",
                boxShadow: "0 4px 20px rgba(108,99,255,0.4)",
              }}>
                + Add Your First Milestone
              </button>
            </div>
          )}
        </main>
      </div>

      {showAddForm && <AddMilestoneForm onAdd={handleAddMilestone} onClose={() => setShowAddForm(false)} />}
    </div>
  );
}

// ─── Timeline View ─────────────────────────────────────────────────────────────
function TimelineView({ milestones, activeMilestone, onSelect }) {
  if (!milestones.length) return null;
  const minYear = milestones[0].year;
  const maxYear = milestones[milestones.length - 1].year;
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);

  return (
    <div style={{ position: "relative" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 24px", color: "#1a1a2e" }}>📍 Your Timeline</h2>

      {/* Year ruler */}
      <div style={{ display: "flex", overflowX: "auto", paddingBottom: 8, marginBottom: 24, gap: 0, borderBottom: "2px solid #F0F0F0" }}>
        {years.map(y => (
          <div key={y} style={{ minWidth: 80, textAlign: "center", flexShrink: 0 }}>
            <div style={{ fontSize: 13, color: milestones.some(m => m.year === y) ? "#1a1a2e" : "#ccc", fontWeight: milestones.some(m => m.year === y) ? 700 : 400 }}>{y}</div>
            <div style={{ width: 1, height: 8, background: milestones.some(m => m.year === y) ? "#6C63FF" : "#E0E0E0", margin: "4px auto 0" }} />
          </div>
        ))}
      </div>

      {/* Timeline items */}
      <div style={{ position: "relative" }}>
        {/* Vertical line */}
        <div style={{ position: "absolute", left: 28, top: 0, bottom: 0, width: 2, background: "linear-gradient(180deg, #6C63FF, #E84393, #00B894)", borderRadius: 1 }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {milestones.map((m, i) => {
            const cat = THEME_COLORS[m.category] || THEME_COLORS.personal;
            const isActive = activeMilestone?.id === m.id;
            const worldEvent = WORLD_EVENTS[m.year];
            return (
              <div key={m.id} onClick={() => onSelect(m)} style={{
                display: "flex", gap: 20, alignItems: "flex-start",
                animation: `slideIn 0.4s ease ${i * 0.06}s both`, cursor: "pointer",
              }}>
                {/* Node */}
                <div style={{
                  width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
                  background: isActive ? `linear-gradient(135deg, ${cat.primary}, ${cat.dark})` : cat.light,
                  border: `2px solid ${cat.primary}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22, transition: "all 0.2s",
                  boxShadow: isActive ? `0 4px 20px ${cat.primary}50` : "none",
                  transform: isActive ? "scale(1.1)" : "scale(1)",
                }}>
                  {m.emoji || CATEGORY_ICONS[m.category]}
                </div>

                {/* Content */}
                <div style={{
                  flex: 1,
                  background: isActive ? cat.light : "white",
                  borderRadius: 16, padding: "16px 20px",
                  border: `1.5px solid ${isActive ? cat.primary : "#F0F0F0"}`,
                  boxShadow: isActive ? `0 4px 20px ${cat.primary}20` : "0 2px 8px rgba(0,0,0,0.04)",
                  transition: "all 0.2s",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1a1a2e" }}>{m.title}</h3>
                    <div style={{ display: "flex", gap: 6, flexShrink: 0, marginLeft: 12 }}>
                      <span style={{ fontSize: 11, background: cat.light, color: cat.text, padding: "3px 8px", borderRadius: 12, fontWeight: 600 }}>{m.year}</span>
                      <span style={{ fontSize: 11, background: "#F8F8F8", color: "#888", padding: "3px 8px", borderRadius: 12 }}>{CATEGORY_ICONS[m.category]} {m.category}</span>
                    </div>
                  </div>
                  <p style={{ margin: "0 0 10px", fontSize: 13, color: "#666", lineHeight: 1.6 }}>{m.description}</p>
                  {worldEvent && (
                    <div style={{ fontSize: 11, color: "#6C63FF", background: "#EDE9FF", padding: "4px 10px", borderRadius: 8, display: "inline-block" }}>
                      🌐 {worldEvent}
                    </div>
                  )}
                  <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, height: 3, background: "#F0F0F0", borderRadius: 2 }}>
                      <div style={{ width: `${m.emotion}%`, height: "100%", background: getEmotionColor(m.emotion), borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 11, color: "#999" }}>{getEmotionLabel(m.emotion)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Grid View ─────────────────────────────────────────────────────────────────
function GridView({ milestones, activeMilestone, onSelect, onDelete }) {
  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 24px", color: "#1a1a2e" }}>⊞ Milestone Grid</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {milestones.map((m, i) => {
          const cat = THEME_COLORS[m.category] || THEME_COLORS.personal;
          const isActive = activeMilestone?.id === m.id;
          return (
            <div key={m.id} onClick={() => onSelect(m)} style={{
              background: "white", borderRadius: 20, overflow: "hidden",
              border: `1.5px solid ${isActive ? cat.primary : "#F0F0F0"}`,
              boxShadow: isActive ? `0 8px 32px ${cat.primary}25` : "0 2px 12px rgba(0,0,0,0.05)",
              cursor: "pointer", transition: "all 0.2s",
              transform: isActive ? "translateY(-2px)" : "none",
              animation: `scaleIn 0.3s ease ${i * 0.05}s both`,
            }}>
              {/* Card header gradient */}
              <div style={{ height: 6, background: `linear-gradient(90deg, ${cat.primary}, ${cat.dark})` }} />
              <div style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ fontSize: 36 }}>{m.emoji || CATEGORY_ICONS[m.category]}</div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: cat.primary, lineHeight: 1 }}>{m.year}</div>
                    <div style={{ fontSize: 11, color: "#aaa" }}>{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m.month - 1] || ""}</div>
                  </div>
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700, color: "#1a1a2e", lineHeight: 1.3 }}>{m.title}</h3>
                <p style={{ margin: "0 0 14px", fontSize: 13, color: "#777", lineHeight: 1.5, height: 40, overflow: "hidden" }}>{m.description}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, background: cat.light, color: cat.text, padding: "4px 10px", borderRadius: 16, fontWeight: 600 }}>
                    {CATEGORY_ICONS[m.category]} {m.category}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 50, height: 4, background: "#F0F0F0", borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${m.emotion}%`, height: "100%", background: getEmotionColor(m.emotion), borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 10, color: "#bbb" }}>{m.emotion}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Arc View (SVG emotion journey) ────────────────────────────────────────────
function ArcView({ milestones, activeMilestone, onSelect }) {
  const W = 800, H = 400, PAD = 60;
  if (!milestones.length) return null;

  const sorted = [...milestones].sort((a, b) => a.year - b.year);
  const minY = sorted[0].year;
  const maxY = sorted[sorted.length - 1].year;

  const xOf = m => PAD + ((m.year + (m.month - 1) / 12 - minY) / Math.max(1, maxY - minY)) * (W - PAD * 2);
  const yOf = m => PAD + 20 + ((1 - m.emotion / 100) * (H - PAD * 2 - 40));

  // Build smooth path
  const points = sorted.map(m => [xOf(m), yOf(m)]);
  let d = "";
  if (points.length === 1) {
    d = `M${points[0][0]},${points[0][1]}`;
  } else {
    d = `M${points[0][0]},${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const mx = (x0 + x1) / 2;
      d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
    }
  }

  // Area fill path
  const lastX = points[points.length - 1][0];
  const firstX = points[0][0];
  const areaD = d + ` L${lastX},${H - PAD + 20} L${firstX},${H - PAD + 20} Z`;

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 8px", color: "#1a1a2e" }}>📈 Emotional Arc</h2>
      <p style={{ fontSize: 14, color: "#888", margin: "0 0 20px" }}>The emotional journey of your life events over time</p>

      <div style={{ background: "white", borderRadius: 20, padding: 20, border: "1px solid #F0F0F0", boxShadow: "0 2px 20px rgba(0,0,0,0.05)", overflowX: "auto" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 500, height: "auto" }}>
          <defs>
            <linearGradient id="arcGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6C63FF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#6C63FF" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="lineGrad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6C63FF" />
              <stop offset="40%" stopColor="#00B894" />
              <stop offset="70%" stopColor="#E17055" />
              <stop offset="100%" stopColor="#E84393" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[25, 50, 75, 100].map(pct => {
            const gy = PAD + 20 + ((1 - pct / 100) * (H - PAD * 2 - 40));
            return (
              <g key={pct}>
                <line x1={PAD} y1={gy} x2={W - PAD} y2={gy} stroke="#F0F0F0" strokeWidth={1} strokeDasharray="4 4" />
                <text x={PAD - 8} y={gy} textAnchor="end" dominantBaseline="central" fontSize={11} fill="#bbb">{pct}</text>
              </g>
            );
          })}

          {/* Year labels */}
          {Array.from(new Set(sorted.map(m => m.year))).map(y => {
            const x = PAD + ((y - minY) / Math.max(1, maxY - minY)) * (W - PAD * 2);
            return (
              <text key={y} x={x} y={H - PAD + 30} textAnchor="middle" fontSize={11} fill="#ccc">{y}</text>
            );
          })}

          {/* Area fill */}
          {points.length > 1 && <path d={areaD} fill="url(#arcGrad)" />}

          {/* Line */}
          <path d={d} fill="none" stroke="url(#lineGrad2)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

          {/* Nodes */}
          {sorted.map(m => {
            const cx = xOf(m), cy = yOf(m);
            const cat = THEME_COLORS[m.category] || THEME_COLORS.personal;
            const isActive = activeMilestone?.id === m.id;
            const r = isActive ? 22 : 16;
            return (
              <g key={m.id} onClick={() => onSelect(m)} style={{ cursor: "pointer" }}>
                {isActive && <circle cx={cx} cy={cy} r={r + 8} fill={cat.primary} opacity={0.15} />}
                <circle cx={cx} cy={cy} r={r} fill={isActive ? cat.primary : "white"} stroke={cat.primary} strokeWidth={2} />
                <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={isActive ? 14 : 10} style={{ userSelect: "none" }}>
                  {m.emoji || CATEGORY_ICONS[m.category]}
                </text>
                {isActive && (
                  <>
                    <rect x={cx - 70} y={cy - r - 46} width={140} height={38} rx={8} fill="#1a1a2e" />
                    <text x={cx} y={cy - r - 32} textAnchor="middle" fontSize={11} fill="white" fontWeight="bold">{m.title}</text>
                    <text x={cx} y={cy - r - 16} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.7)">{m.year} · {getEmotionLabel(m.emotion)}</text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
        {Object.entries(THEME_COLORS).filter(([k]) => k !== "world" && milestones.some(m => m.category === k)).map(([cat, c]) => (
          <div key={cat} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#777" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.primary }} />
            {CATEGORY_ICONS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </div>
        ))}
      </div>
    </div>
  );
}
