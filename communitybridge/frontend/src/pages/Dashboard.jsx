// pages/Dashboard.js
// Works with MOCK DATA so you can see it running immediately
// Replace mock data with real API calls once backend is running

import React, { useState } from 'react';

// ── Mock data — replace with API calls later ─────────────────
const MOCK_ZONES = [
  { name: 'Koramangala', needs: 3, urgency: 'critical', volunteers: 4 },
  { name: 'HSR Layout',  needs: 4, urgency: 'critical', volunteers: 3 },
  { name: 'Whitefield',  needs: 2, urgency: 'high',     volunteers: 6 },
  { name: 'BTM Layout',  needs: 2, urgency: 'high',     volunteers: 5 },
  { name: 'Indiranagar', needs: 1, urgency: 'medium',   volunteers: 8 },
  { name: 'Jayanagar',   needs: 0, urgency: 'covered',  volunteers: 7 },
];

const MOCK_MATCHES = [
  { volunteer: 'Priya S.',  task: 'Food distribution, Koramangala', score: 96 },
  { volunteer: 'Rajan M.',  task: 'Elder care, HSR Layout',          score: 91 },
  { volunteer: 'Aisha K.',  task: 'Tutoring, Whitefield',            score: 88 },
  { volunteer: 'Dev P.',    task: 'Sanitation, BTM Layout',          score: 83 },
];

const ZONE_STYLE = {
  critical: { background: '#FCEBEB', color: '#A32D2D' },
  high:     { background: '#FAEEDA', color: '#854F0B' },
  medium:   { background: '#EAF3DE', color: '#3B6D11' },
  covered:  { background: '#E1F5EE', color: '#0F6E56' },
};

// ── Component ────────────────────────────────────────────────
export default function Dashboard() {
  const [selectedZone, setSelectedZone] = useState(null);

  return (
    <div>
      {/* Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Active needs',        value: '14', color: '#E24B4A' },
          { label: 'Volunteers available',value: '38', color: '#1D9E75' },
          { label: 'Matches today',       value: '9',  color: '#111' },
          { label: 'Coverage score',      value: '74%',color: '#BA7517' },
        ].map(m => (
          <div key={m.label} style={{ background: '#f8f8f8', borderRadius: 8, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>{m.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Zone map */}
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Needs by zone</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
        {MOCK_ZONES.map(zone => (
          <div
            key={zone.name}
            onClick={() => setSelectedZone(zone)}
            style={{
              ...ZONE_STYLE[zone.urgency],
              borderRadius: 10, padding: '14px 16px', cursor: 'pointer',
              border: selectedZone?.name === zone.name ? '2px solid #1D9E75' : '1px solid transparent',
              transition: 'opacity 0.15s',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{zone.name}</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{zone.needs}</div>
            <div style={{ fontSize: 11, marginTop: 2 }}>{zone.urgency}</div>
          </div>
        ))}
      </div>

      {selectedZone && (
        <div style={{ background: '#f8f8f8', borderRadius: 8, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#555' }}>
          {selectedZone.name}: {selectedZone.needs} open need(s) · {selectedZone.volunteers} volunteers available · Status: {selectedZone.urgency}
        </div>
      )}

      {/* AI Matches */}
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>AI-powered volunteer matches</h3>
      <div style={{ border: '1px solid #eee', borderRadius: 10, padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#1D9E75' }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: '#0F6E56' }}>Smart matching engine — top suggestions</span>
        </div>
        {MOCK_MATCHES.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < MOCK_MATCHES.length - 1 ? '1px solid #f0f0f0' : 'none', fontSize: 13 }}>
            <span>{m.volunteer} → {m.task}</span>
            <span style={{ background: '#E1F5EE', color: '#0F6E56', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 500 }}>
              {m.score}% match
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
