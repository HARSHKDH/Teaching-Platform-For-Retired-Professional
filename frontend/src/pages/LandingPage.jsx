import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, Star, Award, ArrowRight, Play, CheckCircle, ChevronDown, Sparkles, Globe, Heart } from 'lucide-react';

const features = [
  { icon: '🧠', title: 'Real-World Wisdom', desc: 'Learn from professionals who\'ve lived the challenges you\'re preparing to face.' },
  { icon: '🔄', title: 'Reverse Mentoring', desc: 'Students teach mentors modern digital skills — a true two-way exchange of knowledge.' },
  { icon: '💚', title: 'Mental Wellness', desc: 'Record private mood check-ins and use a personal reflection space.' },
  { icon: '📜', title: 'Course Certificates', desc: 'Download a Vridhi completion certificate after finishing a course.' },
  { icon: '🤖', title: 'Course Discovery', desc: 'Browse courses shared by approved mentors.' },
  { icon: '🎙️', title: 'Live Sessions', desc: 'Join scheduled meetings using links shared by your mentor.' },
];

const categories = ['Tech & AI', 'Civil Services', 'Life Skills', 'Business', 'Arts & Culture', 'Mental Wellness', 'Science', 'Finance'];

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => { window.removeEventListener('scroll', handleScroll); };
  }, []);

  return (
    <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1a1f3a 50%, #0f172a 100%)' }} className="min-h-screen">

      {/* NAV */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass border-b border-white/10 shadow-2xl' : ''}`}
        style={{ padding: '16px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #1E3A8A, #7c3aed)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🌱</div>
          <span style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 22, background: 'linear-gradient(135deg, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Vridhi</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={() => navigate('/login')} className="btn-ghost" style={{ padding: '10px 20px', fontSize: 14 }}>Sign In</button>
          <button onClick={() => navigate('/signup')} className="btn-primary" style={{ padding: '10px 20px', fontSize: 14 }}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ paddingTop: 120, paddingBottom: 80, paddingLeft: 40, paddingRight: 40, position: 'relative', overflow: 'hidden' }}>
        {/* Glow blobs */}
        <div style={{ position: 'absolute', top: -100, left: -100, width: 500, height: 500, background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 50, right: -100, width: 400, height: 400, background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: 60, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 20, padding: '8px 16px', marginBottom: 24 }}>
              <Sparkles size={14} color="#F59E0B" />
              <span style={{ color: '#F59E0B', fontSize: 13, fontWeight: 600 }}>Where Experience Meets Ambition</span>
            </div>
            <h1 style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.1, marginBottom: 24, fontFamily: 'Poppins' }}>
              Learn from <span style={{ background: 'linear-gradient(135deg, #F59E0B, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Decades</span>
              <br />of Real <span style={{ background: 'linear-gradient(135deg, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Wisdom</span>
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 18, lineHeight: 1.7, marginBottom: 36, maxWidth: 480 }}>
              Vridhi connects you with verified retired professionals who share lifetime expertise. Go beyond textbooks — learn from people who've actually done it.
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/signup?role=student')} className="btn-primary" style={{ fontSize: 16, padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 8 }}>
                I'm a Student <ArrowRight size={18} />
              </button>
              <button onClick={() => navigate('/signup?role=mentor')} className="btn-secondary" style={{ fontSize: 16, padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 8 }}>
                I'm a Mentor <ArrowRight size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 24, marginTop: 40 }}>
              {['No credit card required', 'Free enrollment available', 'Verified mentors only'].map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle size={14} color="#10B981" />
                  <span style={{ color: '#64748b', fontSize: 13 }}>{t}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass" style={{padding:32,borderRadius:24}}>
            {features.slice(0,3).map(f=><div key={f.title} style={{marginBottom:24}}><h3 style={{fontSize:22,fontWeight:700}}>{f.icon} {f.title}</h3><p style={{color:'#94a3b8',marginTop:8}}>{f.desc}</p></div>)}
          </div>
        </div>
      </section>

      {/* DUAL CTA SPLIT SECTION */}
      <section style={{ padding: '80px 40px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontSize: 42, fontWeight: 800, fontFamily: 'Poppins', marginBottom: 16 }}>Choose Your Path</h2>
            <p style={{ color: '#94a3b8', fontSize: 18 }}>Two journeys, one purpose — mutual growth across generations</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: 32 }}>
            {/* Student card */}
            <div className="card-hover" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.15), rgba(99,102,241,0.1))', border: '1px solid rgba(37,99,235,0.3)', borderRadius: 24, padding: 48, cursor: 'pointer' }} onClick={() => navigate('/signup?role=student')}>
              <div style={{ fontSize: 56, marginBottom: 24 }}>🎓</div>
              <h3 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Poppins', marginBottom: 12 }}>For Students</h3>
              <p style={{ color: '#94a3b8', marginBottom: 32, lineHeight: 1.7 }}>Connect with verified experts, enroll in experience-backed courses, track your growth, and build a portfolio of real-world achievements.</p>
              <ul style={{ listStyle: 'none', marginBottom: 36 }}>
                {['Discover approved mentors', 'Enroll in available free batches', 'Earn course completion certificates', 'Private mood check-ins (Sahayak)', 'Share skills via Reverse Mentoring'].map(item => (
                  <li key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, color: '#cbd5e1', fontSize: 14 }}>
                    <CheckCircle size={16} color="#10B981" style={{ flexShrink: 0 }} /> {item}
                  </li>
                ))}
              </ul>
              <button className="btn-primary" style={{ width: '100%', fontSize: 16, padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                Join as Student <ArrowRight size={18} />
              </button>
            </div>

            {/* Mentor card */}
            <div className="card-hover" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(239,68,68,0.08))', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 24, padding: 48, cursor: 'pointer' }} onClick={() => navigate('/signup?role=mentor')}>
              <div style={{ fontSize: 56, marginBottom: 24 }}>🏅</div>
              <h3 style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Poppins', marginBottom: 12 }}>For Mentors</h3>
              <p style={{ color: '#94a3b8', marginBottom: 32, lineHeight: 1.7 }}>Share decades of expertise, stay digitally engaged, and leave a lasting legacy for the next generation.</p>
              <ul style={{ listStyle: 'none', marginBottom: 36 }}>
                {['Create and publish courses', 'Submit credentials for approval', 'Schedule live sessions with meeting links', 'Share your expertise', 'Post legacy projects for real impact'].map(item => (
                  <li key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, color: '#cbd5e1', fontSize: 14 }}>
                    <CheckCircle size={16} color="#F59E0B" style={{ flexShrink: 0 }} /> {item}
                  </li>
                ))}
              </ul>
              <button className="btn-secondary" style={{ width: '100%', fontSize: 16, padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                Become a Mentor <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section style={{ padding: '60px 40px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, fontFamily: 'Poppins', marginBottom: 16 }}>Explore Categories</h2>
          <p style={{ color: '#94a3b8', marginBottom: 40 }}>Explore topics from technology to life skills</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => navigate('/signup?role=student')} className="btn-ghost" style={{ padding: '10px 20px', fontSize: 14 }}>{cat}</button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding: '80px 40px', background: 'rgba(255,255,255,0.01)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontSize: 42, fontWeight: 800, fontFamily: 'Poppins', marginBottom: 16 }}>Why Vridhi is Different</h2>
            <p style={{ color: '#94a3b8', fontSize: 18 }}>Built with empathy, accessibility, and genuine human connection</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,250px),1fr))', gap: 24 }}>
            {features.map(f => (
              <div key={f.title} className="glass card-hover" style={{ padding: 32 }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Poppins', marginBottom: 10 }}>{f.title}</h3>
                <p style={{ color: '#94a3b8', lineHeight: 1.7, fontSize: 14 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* CTA FOOTER */}
      <section style={{ padding: '80px 40px', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <h2 style={{ fontSize: 48, fontWeight: 800, fontFamily: 'Poppins', marginBottom: 20 }}>
            Ready to <span style={{ background: 'linear-gradient(135deg, #F59E0B, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Grow</span>?
          </h2>
          <p style={{ color: '#94a3b8', fontSize: 18, marginBottom: 40 }}>Join thousands of students and mentors building meaningful connections every day.</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <button onClick={() => navigate('/signup?role=student')} className="btn-primary" style={{ fontSize: 16, padding: '16px 40px' }}>Start Learning Free</button>
            <button onClick={() => navigate('/signup?role=mentor')} className="btn-secondary" style={{ fontSize: 16, padding: '16px 40px' }}>Share Your Wisdom</button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 40px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>🌱</span>
          <span style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#60a5fa' }}>Vridhi</span>
          <span style={{ color: '#475569', fontSize: 13 }}>— Where Experience Meets Ambition</span>
        </div>
        <div style={{ color: '#475569', fontSize: 13 }}>© 2026 Vridhi. Built with ❤️ for India</div>
      </footer>
    </div>
  );
}
