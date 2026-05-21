import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mic, MicOff, Video, VideoOff, Monitor, MessageSquare, Users, Hand, Phone, Grid, Send, X, Circle } from 'lucide-react';
import toast from 'react-hot-toast';

const PARTICIPANTS = [
  { id: 1, name: 'Dr. Ashok Kumar', role: 'Host', avatar: 'AK', isHost: true, muted: false, videoOff: false, handRaised: false },
  { id: 2, name: 'Priya Sharma', role: 'Student', avatar: 'PS', muted: true, videoOff: false, handRaised: true },
  { id: 3, name: 'Rahul Mehta', role: 'Student', avatar: 'RM', muted: false, videoOff: true, handRaised: false },
  { id: 4, name: 'Anjali Singh', role: 'Student', avatar: 'AS', muted: true, videoOff: true, handRaised: false },
  { id: 5, name: 'Vikram Nair', role: 'Student', avatar: 'VN', muted: false, videoOff: false, handRaised: false },
];

const INIT_CHAT = [
  { id: 1, sender: 'Dr. Ashok Kumar', text: "Welcome everyone! Today we cover Space Technology.", time: '10:02', isHost: true },
  { id: 2, sender: 'Priya Sharma', text: 'Excited for this session! 🚀', time: '10:03' },
  { id: 3, sender: 'Rahul Mehta', text: 'Can you share slides please?', time: '10:04' },
];

const VideoTile = ({ p, large }) => (
  <div style={{ position: 'relative', background: p.videoOff ? '#1e293b' : 'linear-gradient(135deg,#1e2a4a,#2d1b6e)', borderRadius: large ? 16 : 10, border: p.isHost ? '2px solid rgba(245,158,11,.6)' : '1px solid rgba(255,255,255,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', aspectRatio: '16/9', minHeight: large ? 380 : 130, overflow: 'hidden' }}>
    {p.videoOff
      ? <div style={{ textAlign: 'center' }}><div style={{ width: large ? 72 : 44, height: large ? 72 : 44, borderRadius: '50%', background: 'linear-gradient(135deg,#1E3A8A,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: large ? 28 : 16, fontWeight: 700, color: 'white', margin: '0 auto 6px' }}>{p.avatar}</div></div>
      : <span style={{ fontSize: large ? 48 : 28 }}>{['🧑‍🏫','👩‍🎓','👨‍💻','👩‍💻','👨‍🎓'][p.id - 1]}</span>}
    <div style={{ position: 'absolute', bottom: 6, left: 8, background: 'rgba(0,0,0,.75)', borderRadius: 5, padding: '2px 7px', fontSize: 11, fontWeight: 600, color: 'white', display: 'flex', alignItems: 'center', gap: 4 }}>
      {p.isHost && <span style={{ color: '#F59E0B' }}>⭐</span>}{p.name}
    </div>
    {p.muted && <div style={{ position: 'absolute', top: 7, right: 7, background: 'rgba(239,68,68,.9)', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MicOff size={11} color="white" /></div>}
    {p.handRaised && <div style={{ position: 'absolute', top: 7, left: 7, background: 'rgba(245,158,11,.9)', borderRadius: 5, padding: '2px 6px', fontSize: 12 }}>✋</div>}
  </div>
);

export default function LiveSessionRoom() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const batchTitle = sp.get('batch') || 'Space Technology & Rocket Science';

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [handUp, setHandUp] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [showPeople, setShowPeople] = useState(false);
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(INIT_CHAT);
  const [seconds, setSeconds] = useState(0);
  const [rec, setRec] = useState(false);
  const [grid, setGrid] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => { const t = setInterval(() => setSeconds(s => s + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [chat]);

  const fmt = s => { const m = Math.floor(s / 60); return `${String(m).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`; };

  const send = () => {
    if (!msg.trim()) return;
    setChat(c => [...c, { id: Date.now(), sender: user?.first_name || 'You', text: msg, time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }), isMe: true }]);
    setMsg('');
  };

  const ctrl = (style, onClick, children, title) => (
    <button title={title} onClick={onClick} style={{ ...{ border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }, ...style }}>
      {children}
    </button>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', flexDirection: 'column', fontFamily: "'Inter',sans-serif" }}>

      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', background: 'rgba(15,23,42,.97)', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 16, background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🌱 Vridhi Live</span>
          <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,.1)' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{batchTitle}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {rec && <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(239,68,68,.15)', border: '1px solid rgba(239,68,68,.4)', borderRadius: 6, padding: '3px 9px' }}><div style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444' }} /><span style={{ color: '#ef4444', fontSize: 11, fontWeight: 600 }}>REC</span></div>}
          <span style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: '#60a5fa', letterSpacing: 2 }}>{fmt(seconds)}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(16,185,129,.15)', border: '1px solid rgba(16,185,129,.3)', borderRadius: 6, padding: '3px 9px', fontSize: 12, color: '#10B981', fontWeight: 600 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />{PARTICIPANTS.length} live
          </div>
          {ctrl({ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '6px 10px', color: '#94a3b8' }, () => setGrid(!grid), <Grid size={16} />, 'Toggle Grid')}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
          {grid ? (
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, alignContent: 'start' }}>
              {PARTICIPANTS.map(p => <VideoTile key={p.id} p={p} />)}
            </div>
          ) : (
            <>
              <div style={{ flex: 1, position: 'relative' }}>
                <VideoTile p={PARTICIPANTS[0]} large />
                {sharing && (
                  <div style={{ position: 'absolute', inset: 0, background: '#1e293b', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                    <Monitor size={56} color="#2563EB" />
                    <div style={{ color: '#e2e8f0', fontSize: 16, fontWeight: 600 }}>Screen Share Active</div>
                    <div style={{ color: '#94a3b8', fontSize: 13 }}>Dr. Ashok Kumar is sharing their screen</div>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 2 }}>
                {PARTICIPANTS.slice(1).map(p => <div key={p.id} style={{ flexShrink: 0, width: 200 }}><VideoTile p={p} /></div>)}
                <div style={{ flexShrink: 0, width: 200, position: 'relative', background: camOn ? 'linear-gradient(135deg,#1e2a4a,#2d1b6e)' : '#1e293b', borderRadius: 10, border: '2px solid rgba(37,99,235,.5)', overflow: 'hidden', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {camOn ? <span style={{ fontSize: 26 }}>🫵</span> : <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#1E3A8A,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: 'white' }}>{user?.first_name?.[0] || 'Y'}</div>}
                  <div style={{ position: 'absolute', bottom: 5, left: 7, background: 'rgba(0,0,0,.75)', borderRadius: 4, padding: '2px 5px', fontSize: 10, fontWeight: 600, color: '#60a5fa' }}>You</div>
                  {!micOn && <div style={{ position: 'absolute', top: 5, right: 5, background: 'rgba(239,68,68,.9)', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MicOff size={10} color="white" /></div>}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sidebar */}
        {(showChat || showPeople) && (
          <div style={{ width: 310, background: 'rgba(15,23,42,.97)', borderLeft: '1px solid rgba(255,255,255,.07)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
              {[['Chat', showChat, () => { setShowChat(true); setShowPeople(false); }, <MessageSquare size={13} />],
                [`People (${PARTICIPANTS.length})`, showPeople, () => { setShowPeople(true); setShowChat(false); }, <Users size={13} />]].map(([label, active, fn, icon]) => (
                <button key={label} onClick={fn} style={{ flex: 1, padding: '13px 0', border: 'none', background: active ? 'rgba(37,99,235,.15)' : 'transparent', color: active ? '#60a5fa' : '#64748b', cursor: 'pointer', fontSize: 12, fontWeight: 600, borderBottom: active ? '2px solid #2563EB' : '2px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                  {icon}{label}
                </button>
              ))}
              <button onClick={() => { setShowChat(false); setShowPeople(false); }} style={{ padding: '13px 14px', border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer' }}><X size={13} /></button>
            </div>

            {showChat && (
              <>
                <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {chat.map(m => (
                    <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: m.isMe ? 'flex-end' : 'flex-start' }}>
                      <div style={{ fontSize: 10, color: '#64748b' }}>{m.isMe ? 'You' : m.sender} · {m.time}</div>
                      <div style={{ background: m.isMe ? 'rgba(37,99,235,.25)' : m.isHost ? 'rgba(245,158,11,.1)' : 'rgba(255,255,255,.06)', border: `1px solid ${m.isMe ? 'rgba(37,99,235,.35)' : m.isHost ? 'rgba(245,158,11,.25)' : 'rgba(255,255,255,.08)'}`, borderRadius: m.isMe ? '10px 10px 3px 10px' : '10px 10px 10px 3px', padding: '7px 11px', maxWidth: 210, fontSize: 12, color: '#e2e8f0', lineHeight: 1.5 }}>{m.text}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: 10, borderTop: '1px solid rgba(255,255,255,.07)', display: 'flex', gap: 7 }}>
                  <input value={msg} onChange={e => setMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Message…" style={{ flex: 1, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '9px 11px', color: 'white', fontSize: 12, outline: 'none', fontFamily: "'Inter',sans-serif" }} />
                  <button onClick={send} style={{ background: 'linear-gradient(135deg,#1E3A8A,#2563EB)', border: 'none', borderRadius: 8, padding: '9px 11px', cursor: 'pointer', color: 'white' }}><Send size={14} /></button>
                </div>
              </>
            )}

            {showPeople && (
              <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
                {PARTICIPANTS.map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#1E3A8A,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0 }}>{p.avatar}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: 5 }}>{p.name}{p.isHost && <span style={{ color: '#F59E0B', fontSize: 9 }}>HOST</span>}{p.handRaised && '✋'}</div>
                      <div style={{ fontSize: 10, color: '#64748b' }}>{p.role}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {p.muted ? <MicOff size={13} color="#ef4444" /> : <Mic size={13} color="#10B981" />}
                      {p.videoOff ? <VideoOff size={13} color="#64748b" /> : <Video size={13} color="#10B981" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Control bar */}
      <div style={{ background: 'rgba(10,15,30,.98)', borderTop: '1px solid rgba(255,255,255,.07)', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <div style={{ display: 'flex', gap: 7, flex: 1 }}>
          <button onClick={() => { setRec(!rec); toast.success(rec ? 'Recording stopped' : 'Recording started'); }} style={{ background: rec ? 'rgba(239,68,68,.2)' : 'rgba(255,255,255,.06)', border: `1px solid ${rec ? 'rgba(239,68,68,.4)' : 'rgba(255,255,255,.1)'}`, borderRadius: 8, padding: '7px 12px', cursor: 'pointer', color: rec ? '#ef4444' : '#94a3b8', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Circle size={9} fill={rec ? '#ef4444' : 'transparent'} />{rec ? 'Stop Rec' : 'Record'}
          </button>
        </div>
        <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
          {[
            [micOn, () => setMicOn(!micOn), micOn ? <Mic size={19} color="white" /> : <MicOff size={19} color="white" />, 'Mic'],
            [camOn, () => setCamOn(!camOn), camOn ? <Video size={19} color="white" /> : <VideoOff size={19} color="white" />, 'Camera'],
            [sharing, () => { setSharing(!sharing); toast.success(sharing ? 'Screen share stopped' : 'Screen share started'); }, <Monitor size={19} color="white" />, 'Screen'],
            [handUp, () => { setHandUp(!handUp); toast.success(handUp ? 'Hand lowered' : '✋ Hand raised'); }, <Hand size={19} color="white" />, 'Hand'],
          ].map(([active, fn, icon, title]) => (
            <button key={title} title={title} onClick={fn} style={{ width: 50, height: 50, borderRadius: '50%', border: 'none', cursor: 'pointer', background: active ? (title === 'Hand' || title === 'Screen' ? 'rgba(37,99,235,.8)' : 'rgba(255,255,255,.1)') : 'rgba(239,68,68,.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}>{icon}</button>
          ))}
          <button onClick={() => { toast.success('Session ended. Recording saved.'); navigate(-1); }} style={{ height: 50, padding: '0 22px', borderRadius: 12, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#ef4444,#dc2626)', display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: 13, color: 'white', boxShadow: '0 4px 20px rgba(239,68,68,.4)' }}>
            <Phone size={17} style={{ transform: 'rotate(135deg)' }} /> Leave
          </button>
        </div>
        <div style={{ display: 'flex', gap: 7, flex: 1, justifyContent: 'flex-end' }}>
          {[['Chat', showChat, () => { setShowChat(!showChat); setShowPeople(false); }, <MessageSquare size={13} />], [`People`, showPeople, () => { setShowPeople(!showPeople); setShowChat(false); }, <Users size={13} />]].map(([label, active, fn, icon]) => (
            <button key={label} onClick={fn} style={{ background: active ? 'rgba(37,99,235,.2)' : 'rgba(255,255,255,.06)', border: `1px solid ${active ? 'rgba(37,99,235,.4)' : 'rgba(255,255,255,.1)'}`, borderRadius: 8, padding: '7px 12px', cursor: 'pointer', color: active ? '#60a5fa' : '#94a3b8', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
              {icon}{label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
