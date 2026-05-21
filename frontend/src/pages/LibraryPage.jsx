import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Download, Star, Filter, ChevronRight, Clock, User, Tag, Play, FileText, Video, ArrowLeft, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RESOURCES = [
  { id: 1, title: 'UPSC Prelims Strategy Guide 2026', author: 'Shri T.N. Seshan', type: 'PDF', category: 'Civil Services', pages: 48, rating: 4.9, downloads: 3210, free: true, icon: '📋', desc: 'Complete prelims strategy by a former IAS officer with topic-wise weightage and sources.' },
  { id: 2, title: 'Machine Learning for Beginners', author: 'Dr. Ashok Kumar', type: 'Video Series', category: 'Technology', pages: 12, rating: 4.8, downloads: 5420, free: true, icon: '🤖', desc: '12-part video series covering ML fundamentals with practical Python examples.' },
  { id: 3, title: 'Stress Management Handbook', author: 'Dr. Priya Nambiar', type: 'PDF', category: 'Mental Wellness', pages: 32, rating: 5.0, downloads: 2100, free: true, icon: '💚', desc: 'Evidence-based techniques to manage academic stress and build mental resilience.' },
  { id: 4, title: 'Financial Planning for Millennials', author: 'Prof. Ramesh Iyer', type: 'PDF', category: 'Finance', pages: 60, rating: 4.7, downloads: 1890, free: false, icon: '💰', desc: 'Comprehensive guide to budgeting, investing, and wealth creation for young professionals.' },
  { id: 5, title: 'Leadership in Adversity', author: 'Col. Sunita Mehta', type: 'Video', category: 'Life Skills', pages: 1, rating: 4.9, downloads: 4300, free: true, icon: '🎖️', desc: 'A 90-minute masterclass on leadership and decision-making under pressure.' },
  { id: 6, title: 'Indian Classical Music Basics', author: 'Kavita Rao', type: 'PDF', category: 'Arts', pages: 28, rating: 4.6, downloads: 980, free: true, icon: '🎵', desc: 'Introduction to ragas, talas, and classical composition for beginners.' },
  { id: 7, title: 'Ethics in Governance', author: 'Shri T.N. Seshan', type: 'PDF', category: 'Civil Services', pages: 42, rating: 4.9, downloads: 2670, free: false, icon: '⚖️', desc: 'GS Paper 4 preparation with case studies from Indian administrative experience.' },
  { id: 8, title: 'Corporate Strategy Playbook', author: 'Prof. Ramesh Iyer', type: 'PDF', category: 'Business', pages: 55, rating: 4.8, downloads: 1430, free: false, icon: '📊', desc: 'Real-world frameworks and case studies from 40 years of teaching at IIM-A.' },
  { id: 9, title: 'Meditation & Mindfulness Course', author: 'Dr. Priya Nambiar', type: 'Video Series', category: 'Mental Wellness', pages: 8, rating: 5.0, downloads: 3780, free: true, icon: '🧘', desc: '8-session guided meditation program for students and working professionals.' },
];

const CATEGORIES = ['All', 'Civil Services', 'Technology', 'Mental Wellness', 'Finance', 'Life Skills', 'Arts', 'Business'];

export default function LibraryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = RESOURCES.filter(r =>
    (category === 'All' || r.category === category) &&
    (typeFilter === 'All' || r.type.includes(typeFilter)) &&
    (r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.author.toLowerCase().includes(search.toLowerCase()) ||
      r.desc.toLowerCase().includes(search.toLowerCase()))
  );

  const typeIcon = t => t === 'PDF' ? <FileText size={12} /> : t.includes('Video') ? <Video size={12} /> : <BookOpen size={12} />;

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: "'Inter',sans-serif" }}>
      {/* Nav */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(15,23,42,.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,.07)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <ArrowLeft size={16} /> Back
          </button>
          <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,.1)' }} />
          <span style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 18, background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>📚 Vridhi Library</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Logged in as</div>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#e2e8f0' }}>{user?.first_name || 'Student'}</div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 42, fontWeight: 800, marginBottom: 12 }}>
            Knowledge{' '}
            <span style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Repository</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 17, maxWidth: 560, margin: '0 auto' }}>
            Curated guides, video courses, and research papers authored by India's finest retired professionals
          </p>
        </div>

        {/* Search + filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
            <Search size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search resources, authors, topics…"
              className="input-field" style={{ paddingLeft: 40 }}
            />
          </div>
          <select className="input-field" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ width: 160 }}>
            {['All', 'PDF', 'Video'].map(t => <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>)}
          </select>
        </div>

        {/* Category chips */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 32, paddingBottom: 4 }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)} style={{ padding: '7px 16px', borderRadius: 20, border: `1px solid ${category === c ? '#2563EB' : 'rgba(255,255,255,.1)'}`, background: category === c ? 'rgba(37,99,235,.2)' : 'transparent', color: category === c ? '#60a5fa' : '#94a3b8', cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', transition: 'all .2s' }}>
              {c}
            </button>
          ))}
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: 24, marginBottom: 28, padding: '16px 24px', background: 'rgba(255,255,255,.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,.06)' }}>
          {[['📚', filtered.length, 'Resources'], ['👥', '2,400+', 'Expert Authors'], ['⬇️', '25,000+', 'Downloads'], ['⭐', '4.8', 'Avg Rating']].map(([icon, val, label]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>{icon}</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#e2e8f0' }}>{val}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Resource grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
          {filtered.map(r => (
            <div key={r.id} onClick={() => setSelected(r)} className="glass card-hover" style={{ padding: 24, cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ fontSize: 36 }}>{r.icon}</div>
                <div style={{ display: 'flex', gap: 6, flexDirection: 'column', alignItems: 'flex-end' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: r.type.includes('Video') ? 'rgba(124,58,237,.2)' : 'rgba(37,99,235,.2)', border: `1px solid ${r.type.includes('Video') ? 'rgba(124,58,237,.4)' : 'rgba(37,99,235,.4)'}`, borderRadius: 6, padding: '3px 8px', fontSize: 11, color: r.type.includes('Video') ? '#a78bfa' : '#60a5fa', fontWeight: 600 }}>
                    {typeIcon(r.type)} {r.type}
                  </div>
                  {r.free ? <span style={{ fontSize: 11, color: '#10B981', fontWeight: 600 }}>✓ Free</span> : <span style={{ fontSize: 11, color: '#F59E0B', fontWeight: 600 }}>Premium</span>}
                </div>
              </div>

              <h3 style={{ fontFamily: 'Poppins', fontSize: 15, fontWeight: 700, marginBottom: 8, lineHeight: 1.4, color: '#e2e8f0' }}>{r.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: 12, lineHeight: 1.6, marginBottom: 14 }}>{r.desc.substring(0, 90)}…</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#1E3A8A,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white' }}>
                  {r.author.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{r.author}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#64748b' }}>
                <span>⭐ {r.rating}</span>
                <span>⬇️ {r.downloads.toLocaleString()}</span>
                <span>{r.type === 'PDF' ? `${r.pages} pages` : `${r.pages} ${r.pages === 1 ? 'video' : 'videos'}`}</span>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#475569' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>No resources found</div>
            <div style={{ fontSize: 14, marginTop: 8 }}>Try a different search or category</div>
          </div>
        )}
      </div>

      {/* Resource detail modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 }} onClick={() => setSelected(null)}>
          <div className="glass" style={{ width: '100%', maxWidth: 560, padding: 40, position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 24 }}>
              <div style={{ fontSize: 48 }}>{selected.icon}</div>
              <div>
                <h2 style={{ fontFamily: 'Poppins', fontSize: 20, fontWeight: 700, marginBottom: 6, color: '#e2e8f0' }}>{selected.title}</h2>
                <div style={{ color: '#94a3b8', fontSize: 13 }}>by {selected.author}</div>
              </div>
            </div>

            <p style={{ color: '#94a3b8', lineHeight: 1.7, marginBottom: 24, fontSize: 14 }}>{selected.desc}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
              {[['Category', selected.category], ['Type', selected.type], ['Rating', `⭐ ${selected.rating}`], ['Downloads', selected.downloads.toLocaleString()]].map(([k, v]) => (
                <div key={k} style={{ background: 'rgba(255,255,255,.04)', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {selected.free ? (
                <button onClick={() => { toast.success(`"${selected.title}" downloaded!`); setSelected(null); }} className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Download size={16} /> Download Free
                </button>
              ) : (
                <button onClick={() => toast.error('Enroll in the course to access this resource')} className="btn-secondary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  🔒 Unlock with Course
                </button>
              )}
              {selected.type.includes('Video') && (
                <button onClick={() => { toast.success('Opening video player…'); setSelected(null); }} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Play size={14} /> Preview
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
