// pages/NeedsPage.js
import React, { useState } from 'react';

const MOCK_NEEDS = [
  { id: '1', title: 'Emergency food kits — Koramangala', zone: 'Koramangala', urgency: 'critical', people: 120, assigned: 3, needed: 8, ai_score: 0.96 },
  { id: '2', title: 'Elder care check-ins — HSR Layout',  zone: 'HSR Layout',  urgency: 'critical', people: 40,  assigned: 1, needed: 5, ai_score: 0.92 },
  { id: '3', title: 'Free tutoring camp — Whitefield',    zone: 'Whitefield',  urgency: 'high',     people: 60,  assigned: 4, needed: 6, ai_score: 0.78 },
  { id: '4', title: 'Sanitation drive — BTM Layout',      zone: 'BTM Layout',  urgency: 'high',     people: 200, assigned: 2, needed: 4, ai_score: 0.81 },
];

const URGENCY_COLOR = {
  critical: { bg: '#FCEBEB', text: '#A32D2D' },
  high:     { bg: '#FAEEDA', text: '#854F0B' },
  medium:   { bg: '#EAF3DE', text: '#3B6D11' },
};

export default function NeedsPage() {
  const [selected, setSelected] = useState(null);

  return (
    <div>
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>Active community needs</h3>
      {MOCK_NEEDS.map(need => {
        const pct = Math.round(need.assigned / need.needed * 100);
        const uc = URGENCY_COLOR[need.urgency];
        return (
          <div key={need.id} style={{ border: '1px solid #eee', borderRadius: 12, padding: '1rem 1.25rem', marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{need.title}</div>
                <div style={{ fontSize: 12, color: '#888', marginBottom: 10 }}>
                  {need.zone} · {need.people} people affected · AI urgency score: {Math.round(need.ai_score * 100)}%
                </div>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>
                  Volunteers: {need.assigned} / {need.needed}
                </div>
                <div style={{ height: 4, background: '#f0f0f0', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: '#1D9E75', borderRadius: 2 }} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, marginLeft: 16 }}>
                <span style={{ ...uc, background: uc.bg, color: uc.text, padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 500 }}>
                  {need.urgency}
                </span>
                <button
                  onClick={() => setSelected(selected?.id === need.id ? null : need)}
                  style={{ padding: '5px 12px', fontSize: 12, border: '1px solid #ddd', borderRadius: 7, cursor: 'pointer', background: '#fff' }}
                >
                  {selected?.id === need.id ? 'Hide matches' : 'Match volunteers'}
                </button>
              </div>
            </div>

            {selected?.id === need.id && (
              <div style={{ marginTop: 14, padding: 12, background: '#f8fff8', borderRadius: 8, border: '1px solid #c8eedd' }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#0F6E56', marginBottom: 8 }}>AI match results (mock)</div>
                {['Priya S. — 96% match', 'Rajan M. — 88% match', 'Kiran N. — 79% match'].map((m, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: i < 2 ? '1px solid #e0f0e8' : 'none' }}>
                    <span>{m}</span>
                    <button style={{ fontSize: 11, padding: '2px 10px', border: '1px solid #1D9E75', borderRadius: 5, background: i === 0 ? '#1D9E75' : '#fff', color: i === 0 ? '#fff' : '#1D9E75', cursor: 'pointer' }}>
                      Assign
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
