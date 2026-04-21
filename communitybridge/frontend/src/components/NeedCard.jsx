// src/components/NeedCard.jsx
// Displays one community need with urgency badge and match button

import React from "react";
import { useMatches } from "../hooks/useMatches";

const URGENCY_COLORS = {
  critical: { bg: "#FCEBEB", text: "#A32D2D" },
  high:     { bg: "#FAEEDA", text: "#854F0B" },
  medium:   { bg: "#EAF3DE", text: "#3B6D11" },
  low:      { bg: "#E6F1FB", text: "#185FA5" },
};

export default function NeedCard({ need, onMatchClick }) {
  const progress = need.volunteers_assigned / need.volunteers_needed;
  const urgencyStyle = URGENCY_COLORS[need.urgency] || URGENCY_COLORS.medium;

  return (
    <div style={{
      background: "#fff",
      border: "0.5px solid rgba(0,0,0,0.1)",
      borderRadius: 12,
      padding: "1rem 1.25rem",
      marginBottom: 10,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 15, fontWeight: 500, margin: "0 0 4px" }}>{need.title}</h3>
          <p style={{ fontSize: 12, color: "#888", margin: "0 0 10px" }}>
            {need.zone} · {need.people_affected} people · {timeAgo(need.created_at)}
          </p>

          {/* Progress bar */}
          <div style={{ fontSize: 11, color: "#888", marginBottom: 4 }}>
            Volunteers: {need.volunteers_assigned} / {need.volunteers_needed}
          </div>
          <div style={{ height: 4, background: "#f0f0f0", borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%",
              width: `${Math.round(progress * 100)}%`,
              background: "#1D9E75",
              borderRadius: 2,
              transition: "width 0.4s",
            }} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, marginLeft: 12 }}>
          {/* Urgency badge */}
          <span style={{
            ...urgencyStyle,
            padding: "2px 8px",
            borderRadius: 4,
            fontSize: 11,
            fontWeight: 500,
          }}>
            {need.urgency}
          </span>

          {/* AI urgency score pill */}
          {need.ai_urgency_score > 0 && (
            <span style={{ fontSize: 10, color: "#888" }}>
              AI score: {Math.round(need.ai_urgency_score * 100)}%
            </span>
          )}

          <button
            onClick={() => onMatchClick(need)}
            style={{
              padding: "6px 14px",
              background: "#fff",
              border: "0.5px solid rgba(0,0,0,0.2)",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 12,
            }}
          >
            Match volunteers
          </button>
        </div>
      </div>
    </div>
  );
}

function timeAgo(isoDate) {
  const diff = (Date.now() - new Date(isoDate)) / 1000;
  if (diff < 3600)  return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}
