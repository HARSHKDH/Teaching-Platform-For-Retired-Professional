import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Send, Shield, Heart, Smile, RefreshCw, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const MOODS = [
  { emoji: '😭', label: 'Very Sad', color: '#ef4444' },
  { emoji: '😔', label: 'Sad', color: '#f97316' },
  { emoji: '😐', label: 'Neutral', color: '#eab308' },
  { emoji: '🙂', label: 'Okay', color: '#84cc16' },
  { emoji: '😊', label: 'Good', color: '#10B981' },
];

const PROMPTS = [
  "What's been weighing on your mind lately?",
  "Is there something you wish someone understood about you?",
  "What would you tell your past self right now?",
  "Describe a moment today that made you feel something strongly.",
  "What's one thing you're grateful for, even if today was hard?",
];

const AI_RESPONSES = [
  "Thank you for sharing that. Your feelings are completely valid, and it takes courage to express them. Remember, you are not alone in this.",
  "I hear you. What you're going through sounds really challenging. It's okay to feel overwhelmed sometimes — it's part of being human.",
  "That sounds really tough. Be gentle with yourself today. Small steps forward still count as progress.",
  "Your feelings matter. It's important to give yourself permission to feel what you feel without judgment.",
  "Thank you for trusting this space. What you shared takes strength. You deserve support and compassion.",
];

const ONLINE_USERS = [
  { id: 1, mood: '😔', since: '2 min ago' },
  { id: 2, mood: '😊', since: '5 min ago' },
  { id: 3, mood: '😐', since: '8 min ago' },
  { id: 4, mood: '🙂', since: '12 min ago' },
  { id: 5, mood: '😭', since: '15 min ago' },
];

export default function VentRoomPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mood, setMood] = useState(null);
  const [phase, setPhase] = useState('mood'); // mood | room
  const [msg, setMsg] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, type: 'system', text: '👋 Welcome to the anonymous vent room. This is a safe, judgment-free zone. Your identity is protected.' },
    { id: 2, type: 'ai', text: "I'm Sahayak AI, your compassionate listener. You can share anything here — I'm here to listen without judgment. What's on your mind?" },
  ]);
  const [typing, setTyping] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const chatRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, typing]);

  const enterRoom = () => {
    if (!mood && mood !== 0) { toast.error('Please select your current mood first'); return; }
    setPhase('room');
  };

  const sendMsg = async () => {
    if (!msg.trim()) return;
    const userMsg = { id: Date.now(), type: 'user', text: msg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(m => [...m, userMsg]);
    setMsg('');
    setTyping(true);

    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));

    setTyping(false);
    setMessages(m => [...m, {
      id: Date.now() + 1, type: 'ai',
      text: AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
  };

  if (phase === 'mood') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a 0%,#1a1f3a 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: "'Inter',sans-serif" }}>
        <button onClick={() => navigate(-1)} style={{ position: 'absolute', top: 24, left: 24, background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ maxWidth: 540, width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>💚</div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 36, fontWeight: 800, marginBottom: 12 }}>
            Anonymous{' '}
            <span style={{ background: 'linear-gradient(135deg,#10B981,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Vent Room</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 16, lineHeight: 1.7, marginBottom: 36 }}>
            A safe, AI-moderated space to express your feelings freely. Your identity stays completely anonymous.
          </p>

          {/* Safety badges */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 40 }}>
            {[['🔒', 'Anonymous'], ['🤖', 'AI Moderated'], ['❤️', 'Judgment-Free']].map(([icon, label]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.25)', borderRadius: 20, padding: '6px 14px', fontSize: 13, color: '#10B981', fontWeight: 600 }}>
                {icon} {label}
              </div>
            ))}
          </div>

          <div className="glass" style={{ padding: 36 }}>
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>How are you feeling right now?</h3>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 28 }}>Select your current emotional state to continue</p>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 32 }}>
              {MOODS.map((m, i) => (
                <button key={i} onClick={() => setMood(i)} style={{
                  width: 64, height: 64, borderRadius: '50%',
                  border: `2px solid ${mood === i ? m.color : 'rgba(255,255,255,.1)'}`,
                  background: mood === i ? `${m.color}22` : 'rgba(255,255,255,.04)',
                  cursor: 'pointer', fontSize: 28, transition: 'all .2s',
                  transform: mood === i ? 'scale(1.15)' : 'scale(1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} title={m.label}>
                  {m.emoji}
                </button>
              ))}
            </div>

            {mood !== null && (
              <div style={{ marginBottom: 24, padding: '12px 16px', background: `${MOODS[mood].color}15`, border: `1px solid ${MOODS[mood].color}35`, borderRadius: 10, fontSize: 14, color: MOODS[mood].color, fontWeight: 600 }}>
                {MOODS[mood].emoji} Feeling {MOODS[mood].label}
              </div>
            )}

            <button onClick={enterRoom} className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg,#10B981,#059669)', boxShadow: '0 4px 20px rgba(16,185,129,.3)', fontSize: 15 }}>
              Enter Vent Room Safely →
            </button>
          </div>

          <p style={{ color: '#475569', fontSize: 12, marginTop: 20 }}>
            If you are in crisis, please contact{' '}
            <a href="tel:9152987821" style={{ color: '#60a5fa' }}>iCall: 9152987821</a> or{' '}
            <a href="tel:1800599019" style={{ color: '#60a5fa' }}>Vandrevala Foundation: 1800-599-0019</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', fontFamily: "'Inter',sans-serif" }}>

      {/* Sidebar */}
      <div style={{ width: 260, background: 'rgba(15,23,42,.97)', borderRight: '1px solid rgba(255,255,255,.07)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 18 }}>💚</span>
            <span style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 15, color: '#10B981' }}>Sahayak</span>
          </div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Anonymous Vent Room</div>
        </div>

        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
          <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>Your Status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.2)', borderRadius: 10 }}>
            <span style={{ fontSize: 24 }}>{MOODS[mood]?.emoji}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{MOODS[mood]?.label}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Anonymous user</div>
            </div>
          </div>
        </div>

        <div style={{ padding: '16px 20px', flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
            Online Now ({ONLINE_USERS.length})
          </div>
          {ONLINE_USERS.map(u => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,.04)' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🎭</div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: '#10B981', border: '2px solid #0a0f1e' }} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0' }}>Anonymous {u.id}</div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Feeling {u.mood} · {u.since}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,.07)' }}>
          <button onClick={() => navigate(-1)} style={{ width: '100%', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '9px', cursor: 'pointer', color: '#94a3b8', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Leave Room
          </button>
        </div>
      </div>

      {/* Main chat */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ padding: '14px 24px', background: 'rgba(15,23,42,.97)', borderBottom: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#e2e8f0' }}>🤖 Sahayak AI Listener</div>
            <div style={{ fontSize: 12, color: '#10B981' }}>● Active & listening</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setPromptIndex(i => (i + 1) % PROMPTS.length)} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', color: '#94a3b8', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
              <RefreshCw size={12} /> New Prompt
            </button>
            <button onClick={() => toast('This space is anonymous. No message is stored.', { icon: '🔒' })} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', color: '#94a3b8', fontSize: 12 }}>
              <Info size={14} />
            </button>
          </div>
        </div>

        {/* Conversation prompt banner */}
        <div style={{ padding: '12px 24px', background: 'rgba(16,185,129,.06)', borderBottom: '1px solid rgba(16,185,129,.15)' }}>
          <div style={{ fontSize: 13, color: '#10B981', fontStyle: 'italic' }}>💭 Conversation prompt: "{PROMPTS[promptIndex]}"</div>
        </div>

        {/* Messages */}
        <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {messages.map(m => (
            <div key={m.id} style={{
              display: 'flex', flexDirection: 'column',
              alignItems: m.type === 'user' ? 'flex-end' : 'flex-start',
              gap: 4,
            }}>
              {m.type === 'system' && (
                <div style={{ alignSelf: 'center', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 20, padding: '6px 16px', fontSize: 12, color: '#64748b', textAlign: 'center', maxWidth: 500 }}>{m.text}</div>
              )}
              {m.type === 'ai' && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', maxWidth: '70%' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#10B981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🤖</div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Sahayak AI{m.time ? ` · ${m.time}` : ''}</div>
                    <div style={{ background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.2)', borderRadius: '4px 12px 12px 12px', padding: '12px 16px', fontSize: 14, color: '#e2e8f0', lineHeight: 1.6 }}>{m.text}</div>
                  </div>
                </div>
              )}
              {m.type === 'user' && (
                <div style={{ maxWidth: '70%' }}>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, textAlign: 'right' }}>You (anonymous) · {m.time}</div>
                  <div style={{ background: 'rgba(37,99,235,.2)', border: '1px solid rgba(37,99,235,.3)', borderRadius: '12px 4px 12px 12px', padding: '12px 16px', fontSize: 14, color: '#e2e8f0', lineHeight: 1.6 }}>{m.text}</div>
                </div>
              )}
            </div>
          ))}

          {typing && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#10B981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</div>
              <div style={{ background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.2)', borderRadius: '4px 12px 12px 12px', padding: '14px 18px', display: 'flex', gap: 5, alignItems: 'center' }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#10B981', animation: `bounce ${0.6}s ${i * 0.15}s infinite alternate` }} />)}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,.07)', background: 'rgba(10,15,30,.98)' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <textarea
                ref={inputRef}
                value={msg}
                onChange={e => setMsg(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } }}
                placeholder="Type how you feel… (Enter to send, Shift+Enter for new line)"
                style={{ width: '100%', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', resize: 'none', minHeight: 52, maxHeight: 120, fontFamily: "'Inter',sans-serif", lineHeight: 1.5 }}
                rows={2}
              />
            </div>
            <button onClick={sendMsg} style={{ width: 52, height: 52, borderRadius: 12, background: 'linear-gradient(135deg,#10B981,#059669)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(16,185,129,.35)' }}>
              <Send size={18} color="white" />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: '#475569' }}>
            <Shield size={10} /> Messages are anonymous and not stored. You are safe here.
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce { from { transform: translateY(0); } to { transform: translateY(-5px); } }
      `}</style>
    </div>
  );
}
