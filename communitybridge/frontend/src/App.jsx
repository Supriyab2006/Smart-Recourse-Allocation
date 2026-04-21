// App.js — CommunityBridge main app
// This is the entry point. It handles routing between pages.

import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import NeedsPage from './pages/NeedsPage';
import VolunteersPage from './pages/VolunteersPage';
import ReportPage from './pages/ReportPage';

const TABS = ['Dashboard', 'Community Needs', 'Volunteers', 'Submit Report'];

export default function App() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '1rem', fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid #eee' }}>
        <div style={{ fontSize: 20, fontWeight: 600 }}>
          Community<span style={{ color: '#1D9E75' }}>Bridge</span>
        </div>
        <div style={{ fontSize: 12, color: '#888' }}>Google Solution Challenge 2026</div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 4, background: '#f5f5f5', padding: 4, borderRadius: 10, marginBottom: 24 }}>
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            style={{
              flex: 1, padding: '7px 0', border: 'none', borderRadius: 7, cursor: 'pointer',
              fontSize: 13, fontWeight: activeTab === i ? 500 : 400,
              background: activeTab === i ? '#fff' : 'transparent',
              color: activeTab === i ? '#111' : '#666',
              boxShadow: activeTab === i ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Page Content */}
      {activeTab === 0 && <Dashboard />}
      {activeTab === 1 && <NeedsPage />}
      {activeTab === 2 && <VolunteersPage />}
      {activeTab === 3 && <ReportPage />}
    </div>
  );
}
