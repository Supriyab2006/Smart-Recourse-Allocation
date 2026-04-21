// pages/VolunteersPage.js
import React from 'react';

const MOCK_VOLUNTEERS = [
  { name: 'Priya Sharma',  skills: ['Food distribution', 'Logistics'],    zone: 'Koramangala', available: true,  past: 12 },
  { name: 'Rajan Menon',   skills: ['Elder care', 'First aid'],            zone: 'HSR Layout',  available: true,  past: 9  },
  { name: 'Aisha Khan',    skills: ['Teaching', 'English', 'Math'],        zone: 'Whitefield',  available: true,  past: 7  },
  { name: 'Dev Prasad',    skills: ['Sanitation', 'Field ops'],            zone: 'BTM Layout',  available: false, past: 5  },
  { name: 'Sneha Rao',     skills: ['Medical', 'Counselling'],             zone: 'Jayanagar',   available: true,  past: 14 },
  { name: 'Kiran Nair',    skills: ['Transport', 'Delivery'],              zone: 'Indiranagar', available: true,  past: 3  },
];

const COLORS = ['#E1F5EE', '#EEEDFE', '#FAEEDA', '#E6F1FB', '#E1F5EE', '#FAEEDA'];
const TEXT_C = ['#0F6E56', '#534AB7', '#854F0B', '#185FA5', '#0F6E56', '#854F0B'];

export default function VolunteersPage() {
  return (
    <div>
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>Registered volunteers ({MOCK_VOLUNTEERS.length})</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {MOCK_VOLUNTEERS.map((v, i) => (
          <div key={v.name} style={{ border: '1px solid #eee', borderRadius: 12, padding: '1rem', display: 'flex', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: COLORS[i], color: TEXT_C[i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 500, flexShrink: 0 }}>
              {v.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{v.name}</div>
              <div style={{ fontSize: 11, color: '#888', margin: '3px 0' }}>
                {v.skills.map(s => (
                  <span key={s} style={{ background: '#f0f0f0', borderRadius: 3, padding: '1px 6px', marginRight: 3, fontSize: 10 }}>{s}</span>
                ))}
              </div>
              <div style={{ fontSize: 11, color: v.available ? '#1D9E75' : '#BA7517' }}>
                {v.available ? 'Available now' : 'On assignment'} · {v.zone} · {v.past} past tasks
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
