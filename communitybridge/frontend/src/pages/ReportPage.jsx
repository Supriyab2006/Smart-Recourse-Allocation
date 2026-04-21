// pages/ReportPage.js
// Submission form — simulates AI urgency classification
import React, { useState } from 'react';

const ZONES = ['Koramangala', 'HSR Layout', 'Whitefield', 'BTM Layout', 'Indiranagar', 'Jayanagar'];
const CATEGORIES = ['Food & nutrition', 'Medical care', 'Education', 'Elder care', 'Sanitation', 'Shelter'];

// Keyword-based urgency simulation (replace with real Gemini call via backend)
function simulateAI(text) {
  const t = text.toLowerCase();
  if (t.includes('emergency') || t.includes('critical') || t.includes('no food') || t.includes('urgent') || t.includes('immediately'))
    return { urgency: 'Critical', score: 94, color: '#A32D2D', bg: '#FCEBEB' };
  if (t.includes('need') || t.includes('require') || t.includes('important') || t.includes('soon'))
    return { urgency: 'High', score: 78, color: '#854F0B', bg: '#FAEEDA' };
  return { urgency: 'Medium', score: 61, color: '#3B6D11', bg: '#EAF3DE' };
}

export default function ReportPage() {
  const [form, setForm] = useState({ category: '', zone: '', description: '', people: '', name: '' });
  const [aiResult, setAiResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    if (!form.description || !form.zone || !form.category) {
      alert('Please fill in category, zone, and description');
      return;
    }
    const result = simulateAI(form.description);
    setAiResult(result);
    setTimeout(() => setSubmitted(true), 1200);
  };

  if (submitted) return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>✓</div>
      <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>Need submitted!</div>
      <div style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
        AI classified as <strong style={{ color: aiResult.color }}>{aiResult.urgency}</strong> ({aiResult.score}% confidence). Matching volunteers now.
      </div>
      <button onClick={() => { setSubmitted(false); setAiResult(null); setForm({ category:'', zone:'', description:'', people:'', name:'' }); }}
        style={{ padding: '8px 20px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
        Submit another
      </button>
    </div>
  );

  return (
    <div>
      <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>Submit a community need report</h3>
      <div style={{ border: '1px solid #eee', borderRadius: 12, padding: '1.25rem' }}>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>Category *</label>
            <select name="category" value={form.category} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #ddd', fontSize: 13 }}>
              <option value="">Select...</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>Zone / Ward *</label>
            <select name="zone" value={form.zone} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #ddd', fontSize: 13 }}>
              <option value="">Select...</option>
              {ZONES.map(z => <option key={z}>{z}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>Description * (AI will read this to classify urgency)</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the need in plain language, e.g: There are 80 elderly residents in this area who have had no food since yesterday and urgently need help..."
            style={{ width: '100%', minHeight: 80, padding: '8px 10px', borderRadius: 7, border: '1px solid #ddd', fontSize: 13, resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>People affected</label>
            <input name="people" type="number" value={form.people} onChange={handleChange} placeholder="e.g. 50"
              style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #ddd', fontSize: 13 }} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>Your name (optional)</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="NGO or volunteer name"
              style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #ddd', fontSize: 13 }} />
          </div>
        </div>

        {/* AI preview — shows as user types */}
        {form.description.length > 20 && !aiResult && (
          <div style={{ background: '#f0f8ff', border: '1px solid #c5dff7', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 12, color: '#185FA5' }}>
            AI preview: {simulateAI(form.description).urgency} ({simulateAI(form.description).score}% confidence) — this updates as you type
          </div>
        )}

        {aiResult && (
          <div style={{ background: aiResult.bg, border: `1px solid ${aiResult.color}40`, borderRadius: 8, padding: '10px 14px', marginBottom: 12, fontSize: 13 }}>
            <strong style={{ color: aiResult.color }}>AI classified: {aiResult.urgency}</strong>
            <span style={{ color: '#888', marginLeft: 8 }}>{aiResult.score}% confidence — matching volunteers...</span>
          </div>
        )}

        <button onClick={handleSubmit}
          style={{ padding: '9px 22px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
          Submit report
        </button>
      </div>
    </div>
  );
}
