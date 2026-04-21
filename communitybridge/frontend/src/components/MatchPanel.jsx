// src/components/MatchPanel.jsx
// Shows AI match results for a selected need

import React, { useEffect } from "react";
import { useMatches } from "../hooks/useMatches";

function ScoreBar({ label, value }) {
  const color = value >= 0.75 ? "#1D9E75" : value >= 0.45 ? "#BA7517" : "#E24B4A";
  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#888", marginBottom: 2 }}>
        <span>{label}</span>
        <span>{Math.round(value * 100)}%</span>
      </div>
      <div style={{ height: 3, background: "#f0f0f0", borderRadius: 2 }}>
        <div style={{ height: "100%", width: `${Math.round(value * 100)}%`, background: color, borderRadius: 2 }} />
      </div>
    </div>
  );
}

export default function MatchPanel({ need, onAssign }) {
  const { matches, loading, error, fetchMatches, assignVolunteer } = useMatches();

  useEffect(() => {
    if (need) fetchMatches(need.id);
  }, [need, fetchMatches]);

  if (!need) return null;

  return (
    <div style={{
      background: "#fff",
      border: "0.5px solid rgba(0,0,0,0.1)",
      borderRadius: 12,
      padding: "1rem 1.25rem",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#1D9E75" }} />
        <span style={{ fontSize: 13, fontWeight: 500, color: "#0F6E56" }}>
          AI match results for: {need.title}
        </span>
      </div>

      {loading && <p style={{ fontSize: 13, color: "#888" }}>Computing matches...</p>}
      {error   && <p style={{ fontSize: 13, color: "#A32D2D" }}>Error: {error}</p>}

      {matches.map((m, i) => (
        <div key={m.volunteer_id} style={{
          padding: "10px 0",
          borderBottom: i < matches.length - 1 ? "0.5px solid rgba(0,0,0,0.08)" : "none",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div>
              <span style={{ fontSize: 13, fontWeight: i === 0 ? 500 : 400 }}>
                #{m.rank} {m.volunteer_name}
              </span>
              <span style={{
                marginLeft: 8, fontSize: 11, fontWeight: 500,
                padding: "1px 6px", borderRadius: 4,
                background: "#E1F5EE", color: "#0F6E56",
              }}>
                {Math.round(m.total_score * 100)}% match
              </span>
            </div>
            <button
              onClick={() => assignVolunteer(m.volunteer_id, need.id)}
              style={{
                padding: "4px 12px", fontSize: 11, cursor: "pointer",
                background: i === 0 ? "#1D9E75" : "#fff",
                color: i === 0 ? "#fff" : "inherit",
                border: "0.5px solid rgba(0,0,0,0.2)",
                borderRadius: 6,
              }}
            >
              Assign
            </button>
          </div>
          <ScoreBar label="Skill match"   value={m.skill_score} />
          <ScoreBar label="Distance"      value={m.distance_score} />
          <ScoreBar label="Availability"  value={m.availability_score} />
          <ScoreBar label="Past history"  value={m.history_score} />
        </div>
      ))}
    </div>
  );
}
