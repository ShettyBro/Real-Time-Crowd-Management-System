import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Calendar, Clock, Users, Zap, ChevronDown, Star, Trophy, Code2, Music } from 'lucide-react'
import IgniteLogo from '../components/IgniteLogo'

function useCountdown(targetDate) {
  const calc = () => {
    const diff = new Date(targetDate) - new Date()
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    return {
      days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours:   Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    }
  }
  const [time, setTime] = useState(calc)
  useEffect(() => {
    const t = setInterval(() => setTime(calc()), 1000)
    return () => clearInterval(t)
  }, [])
  return time
}

const schedule = [
  {
    day: 'Day 1', date: 'Aug 15', label: 'Kickoff & Tech',
    color: '#4F46E5', light: '#EEF2FF', border: '#C7D2FE',
    events: [
      { time: '09:00 AM', name: 'Opening Ceremony',  icon: '🎉', tag: 'All Access', tagColor: '#15803D', tagBg: '#DCFCE7' },
      { time: '11:00 AM', name: 'Tech Hackathon',    icon: '💻', tag: 'Pass Required', tagColor: '#92400E', tagBg: '#FEF3C7' },
      { time: '02:00 PM', name: 'Coding Challenge',  icon: '⌨️', tag: 'Pass Required', tagColor: '#92400E', tagBg: '#FEF3C7' },
    ],
  },
  {
    day: 'Day 2', date: 'Aug 16', label: 'Culture & Arts',
    color: '#7C3AED', light: '#F5F3FF', border: '#DDD6FE',
    events: [
      { time: '10:00 AM', name: 'Art Exhibition',   icon: '🎨', tag: 'All Access',   tagColor: '#15803D', tagBg: '#DCFCE7' },
      { time: '03:00 PM', name: 'Battle of Bands',  icon: '🎸', tag: 'Pass Required', tagColor: '#92400E', tagBg: '#FEF3C7' },
      { time: '06:00 PM', name: 'Cultural Night',   icon: '✨', tag: 'Pass Required', tagColor: '#92400E', tagBg: '#FEF3C7' },
    ],
  },
  {
    day: 'Day 3', date: 'Aug 17', label: 'Finale & Awards',
    color: '#0891B2', light: '#ECFEFF', border: '#A5F3FC',
    events: [
      { time: '10:00 AM', name: 'Project Expo',       icon: '🚀', tag: 'Pass Required', tagColor: '#92400E', tagBg: '#FEF3C7' },
      { time: '02:00 PM', name: 'Gaming Tournament',  icon: '🎮', tag: 'Pass Required', tagColor: '#92400E', tagBg: '#FEF3C7' },
      { time: '05:00 PM', name: 'Closing & Awards',   icon: '🏆', tag: 'All Access',    tagColor: '#15803D', tagBg: '#DCFCE7' },
    ],
  },
]

export default function Landing() {
  const countdown = useCountdown('2026-08-15T09:00:00')

  return (
    <div style={{ fontFamily: "'Space Grotesk', Inter, sans-serif", color: '#0F172A', background: '#fff', overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800&display=swap');
        @keyframes bounce-y { 0%,100%{transform:translateX(-50%) translateY(0)} 50%{transform:translateX(-50%) translateY(7px)} }
        @keyframes fade-in { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .hero-animate { animation: fade-in 0.7s ease both; }
      `}</style>

      {/* ── NAV ──────────────────────────────────────────────── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 999,
        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #E2E8F0',
        padding: '0 clamp(20px,5vw,64px)',
        height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 1px 8px rgba(0,0,0,0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <IgniteLogo size={36} />
          <div>
            <div style={{ fontWeight: 900, fontSize: '1rem', color: '#0F172A', letterSpacing: '-0.5px', lineHeight: 1.1 }}>IGNITE <span style={{ color: '#4F46E5' }}>2026</span></div>
            <div style={{ fontSize: '0.6rem', color: '#94A3B8', letterSpacing: '0.5px', textTransform: 'uppercase', fontWeight: 600 }}>Annual Tech & Cultural Fest</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link to="/login" style={{
            padding: '8px 18px', borderRadius: 8,
            border: '1.5px solid #E2E8F0', color: '#334155',
            fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none',
          }}>Sign In</Link>
          <Link to="/register" style={{
            padding: '8px 18px', borderRadius: 8,
            background: '#4F46E5', color: '#fff',
            fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none',
            boxShadow: '0 2px 8px rgba(79,70,229,0.3)',
          }}>Get Your Pass →</Link>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(160deg, #F8FAFF 0%, #EEF2FF 40%, #F5F3FF 70%, #FAFAFA 100%)',
        padding: 'clamp(64px,10vw,100px) clamp(20px,5vw,64px) clamp(56px,8vw,80px)',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
        borderBottom: '1px solid #E2E8F0',
      }}>
        {/* Decorative circles */}
        <div style={{ position:'absolute',top:-80,right:-80,width:360,height:360,background:'radial-gradient(circle,#4F46E510 0%,transparent 70%)',pointerEvents:'none' }} />
        <div style={{ position:'absolute',bottom:-60,left:-60,width:280,height:280,background:'radial-gradient(circle,#7C3AED0C 0%,transparent 70%)',pointerEvents:'none' }} />
        <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(#4F46E510 1.5px,transparent 1.5px)',backgroundSize:'32px 32px',pointerEvents:'none' }} />

        <div className="hero-animate" style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto' }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: '#fff', border: '1.5px solid #C7D2FE',
            borderRadius: 50, padding: '5px 16px',
            fontSize: '0.77rem', color: '#4F46E5', fontWeight: 700,
            marginBottom: 28, boxShadow: '0 2px 8px rgba(79,70,229,0.1)',
            textTransform: 'uppercase', letterSpacing: '0.5px',
          }}>
            <Zap size={11} fill="#4F46E5" strokeWidth={0} /> Annual Tech & Cultural Fest · 3 Days
          </div>

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(3.5rem,11vw,8rem)', fontWeight: 900,
            lineHeight: 0.9, letterSpacing: '-0.04em', margin: '0 0 10px',
            color: '#0F172A',
          }}>
            IGNITE
          </h1>
          <div style={{
            fontSize: 'clamp(1.6rem,4.5vw,3.2rem)', fontWeight: 800,
            letterSpacing: '-0.02em', marginBottom: 22,
            background: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>2026</div>

          <p style={{
            color: '#64748B', fontSize: 'clamp(0.95rem,2vw,1.1rem)',
            lineHeight: 1.8, maxWidth: 500, margin: '0 auto 14px',
          }}>
            Three days of hackathons, performances, competitions and culture. Your fest. Your stage.
          </p>

          {/* Meta */}
          <div style={{ display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap', marginBottom:36 }}>
            {[
              { icon: Calendar, text: 'Aug 15–17, 2026' },
              { icon: Clock,    text: '9:00 AM — 10:00 PM' },
              { icon: MapPin,   text: 'Main Campus Grounds' },
              { icon: Users,    text: '5,000+ Participants' },
            ].map((m, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:5, color:'#64748B', fontSize:'0.83rem', fontWeight:500 }}>
                <m.icon size={13} color="#4F46E5" strokeWidth={2} /> {m.text}
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', marginBottom:52 }}>
            <Link to="/register" style={{
              display:'inline-flex', alignItems:'center', gap:8,
              background:'linear-gradient(135deg,#4F46E5,#7C3AED)',
              color:'#fff', padding:'13px 30px', borderRadius:12,
              fontWeight:800, fontSize:'0.98rem', textDecoration:'none',
              boxShadow:'0 6px 20px rgba(79,70,229,0.35)',
            }}>
              Get Your Pass <ArrowRight size={16} />
            </Link>
            <a href="#schedule" style={{
              display:'inline-flex', alignItems:'center', gap:6,
              background:'#fff', border:'1.5px solid #E2E8F0',
              color:'#334155', padding:'13px 24px', borderRadius:12,
              fontWeight:600, fontSize:'0.95rem', textDecoration:'none',
              boxShadow:'0 1px 4px rgba(0,0,0,0.05)',
            }}>
              View Schedule
            </a>
          </div>

          {/* Countdown */}
          <div>
            <div style={{ fontSize:'0.7rem', color:'#94A3B8', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600, marginBottom:14 }}>Fest starts in</div>
            <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
              {[
                { v: countdown.days,    l: 'Days' },
                { v: countdown.hours,   l: 'Hours' },
                { v: countdown.minutes, l: 'Minutes' },
                { v: countdown.seconds, l: 'Seconds' },
              ].map((c, i) => (
                <div key={i} style={{
                  background: '#fff', border: '1.5px solid #E2E8F0',
                  borderRadius: 14, padding: '14px 20px', minWidth: 72,
                  textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                }}>
                  <div style={{ fontSize:'2rem', fontWeight:800, color:'#4F46E5', lineHeight:1, fontVariantNumeric:'tabular-nums' }}>
                    {String(c.v).padStart(2,'0')}
                  </div>
                  <div style={{ fontSize:'0.65rem', color:'#94A3B8', marginTop:4, textTransform:'uppercase', letterSpacing:'1px', fontWeight:600 }}>{c.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div style={{ position:'absolute',bottom:22,left:'50%',color:'#CBD5E1',animation:'bounce-y 2s infinite' }}>
          <ChevronDown size={20} />
        </div>
      </div>

      {/* ── STATS STRIP ──────────────────────────────────────── */}
      <div style={{ background:'#0F172A', padding:'24px clamp(20px,5vw,64px)' }}>
        <div style={{ maxWidth:900,margin:'0 auto',display:'flex',justifyContent:'space-around',flexWrap:'wrap',gap:20 }}>
          {[
            { icon: Trophy, v:'₹5L+',    l:'Total Prize Pool' },
            { icon: Users,  v:'5,000+',  l:'Expected Participants' },
            { icon: Star,   v:'20+',     l:'Competitions & Events' },
            { icon: Music,  v:'3 Nights',l:'Live Performances' },
          ].map((s,i) => (
            <div key={i} style={{ display:'flex',alignItems:'center',gap:12 }}>
              <div style={{ width:38,height:38,background:'rgba(79,70,229,0.2)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center' }}>
                <s.icon size={18} color="#818CF8" strokeWidth={1.75} />
              </div>
              <div>
                <div style={{ fontWeight:800,fontSize:'1.2rem',color:'#fff',lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:'0.72rem',color:'rgba(255,255,255,0.4)',marginTop:2 }}>{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── ABOUT ────────────────────────────────────────────── */}
      <div style={{ background:'#fff', padding:'80px clamp(20px,5vw,64px)' }}>
        <div style={{ maxWidth:1020,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:56,alignItems:'center' }}>
          <div>
            <div style={{ fontSize:'0.75rem',color:'#4F46E5',fontWeight:700,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:12 }}>About the Fest</div>
            <h2 style={{ fontSize:'clamp(1.7rem,3.5vw,2.4rem)',fontWeight:800,letterSpacing:'-0.02em',lineHeight:1.2,color:'#0F172A',marginBottom:16 }}>
              Three days that will define your college memory.
            </h2>
            <p style={{ color:'#64748B',lineHeight:1.85,fontSize:'0.93rem',marginBottom:14 }}>
              IGNITE 2026 is the annual inter-college fest bringing together students from across the state for three days packed with technology, art, music, sports, and culture.
            </p>
            <p style={{ color:'#64748B',lineHeight:1.85,fontSize:'0.93rem',marginBottom:28 }}>
              Compete in hackathons, showcase your talent, watch electrifying live acts, and win big prizes. Registration includes access to selected events — get your pass now.
            </p>
            <div style={{ display:'flex',flexWrap:'wrap',gap:10 }}>
              {['Inter-College','Cash Prizes','Food Stalls','Live Performances','Tech & Culture'].map(t => (
                <span key={t} style={{ background:'#F1F5F9',border:'1px solid #E2E8F0',color:'#334155',padding:'5px 13px',borderRadius:50,fontSize:'0.8rem',fontWeight:600 }}>{t}</span>
              ))}
            </div>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
            {[
              { e:'🎓',t:'Cultural Events',  d:'Dance, drama, music and creative arts',   bg:'#FFF7ED',br:'#FED7AA' },
              { e:'💡',t:'Tech Competitions',d:'Hackathon, coding, robotics',             bg:'#EEF2FF',br:'#C7D2FE' },
              { e:'🎮',t:'Gaming & Sports',  d:'Tournaments with exciting prize money',    bg:'#F0FDF4',br:'#BBF7D0' },
              { e:'🍱',t:'Food & Fun',       d:'Curated food stalls, fun zones & more',   bg:'#FDF4FF',br:'#E9D5FF' },
            ].map((c,i) => (
              <div key={i} style={{ background:c.bg,border:`1.5px solid ${c.br}`,borderRadius:16,padding:'20px 16px',transition:'transform 0.2s' }}
                onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'}
                onMouseLeave={e=>e.currentTarget.style.transform=''}>
                <div style={{ fontSize:'1.6rem',marginBottom:10 }}>{c.e}</div>
                <div style={{ fontWeight:700,fontSize:'0.88rem',marginBottom:4,color:'#0F172A' }}>{c.t}</div>
                <div style={{ fontSize:'0.78rem',color:'#64748B',lineHeight:1.55 }}>{c.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SCHEDULE ─────────────────────────────────────────── */}
      <div id="schedule" style={{ background:'#F8FAFC',padding:'80px clamp(20px,5vw,64px)',borderTop:'1px solid #E2E8F0' }}>
        <div style={{ maxWidth:1040,margin:'0 auto' }}>
          <div style={{ textAlign:'center',marginBottom:52 }}>
            <div style={{ fontSize:'0.75rem',color:'#4F46E5',fontWeight:700,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:12 }}>Schedule</div>
            <h2 style={{ fontSize:'clamp(1.7rem,3.5vw,2.4rem)',fontWeight:800,letterSpacing:'-0.02em',color:'#0F172A' }}>3 Days of Non-Stop Action</h2>
            <p style={{ color:'#64748B',fontSize:'0.9rem',marginTop:8 }}>All events included with your fest pass. Check each event for pass type.</p>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))',gap:20 }}>
            {schedule.map((day,di) => (
              <div key={di} style={{ background:'#fff',borderRadius:20,overflow:'hidden',border:`1.5px solid ${day.border}`,boxShadow:'0 2px 12px rgba(0,0,0,0.04)' }}>
                <div style={{ background:`linear-gradient(135deg,${day.color}14,${day.color}08)`,borderBottom:`1px solid ${day.border}`,padding:'16px 20px' }}>
                  <div style={{ color:day.color,fontSize:'0.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'1px' }}>{day.day}</div>
                  <div style={{ fontWeight:800,fontSize:'1.1rem',color:'#0F172A',marginTop:2 }}>{day.date} <span style={{ color:'#64748B',fontWeight:500,fontSize:'0.95rem' }}>— {day.label}</span></div>
                </div>
                {day.events.map((ev,ei) => (
                  <div key={ei} style={{ padding:'14px 20px',borderBottom:ei<day.events.length-1?'1px solid #F1F5F9':'none',display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:10 }}>
                    <div style={{ display:'flex',gap:10,alignItems:'flex-start' }}>
                      <span style={{ fontSize:'1.2rem',marginTop:2 }}>{ev.icon}</span>
                      <div>
                        <div style={{ fontWeight:700,fontSize:'0.9rem',color:'#0F172A' }}>{ev.name}</div>
                        <div style={{ fontSize:'0.72rem',color:'#94A3B8',marginTop:2,fontWeight:500 }}>{ev.time}</div>
                      </div>
                    </div>
                    <span style={{ fontSize:'0.65rem',fontWeight:700,padding:'3px 9px',borderRadius:50,background:ev.tagBg,color:ev.tagColor,whiteSpace:'nowrap',flexShrink:0,marginTop:2 }}>{ev.tag}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── REGISTRATION STEPS ───────────────────────────────── */}
      <div style={{ background:'#fff',padding:'80px clamp(20px,5vw,64px)',borderTop:'1px solid #E2E8F0' }}>
        <div style={{ maxWidth:960,margin:'0 auto' }}>
          <div style={{ textAlign:'center',marginBottom:52 }}>
            <div style={{ fontSize:'0.75rem',color:'#4F46E5',fontWeight:700,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:12 }}>How to Register</div>
            <h2 style={{ fontSize:'clamp(1.7rem,3.5vw,2.4rem)',fontWeight:800,letterSpacing:'-0.02em',color:'#0F172A' }}>Your pass in 4 simple steps</h2>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:24,position:'relative' }}>
            {[
              { n:'01',title:'Create Account',    desc:'Sign up with your name, email and college details.',        c:'#4F46E5' },
              { n:'02',title:'Choose Events',     desc:'Browse and select the events & competitions you want.',     c:'#7C3AED' },
              { n:'03',title:'Pay & Submit UTR',  desc:'Pay via UPI and enter your transaction reference number.',  c:'#0891B2' },
              { n:'04',title:'Get Your QR Pass',  desc:'Verified instantly — your QR code is ready to scan at gate.',c:'#059669' },
            ].map((s,i)=>(
              <div key={i} style={{ position:'relative' }}>
                <div style={{ width:48,height:48,borderRadius:14,background:`${s.c}12`,border:`2px solid ${s.c}25`,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:'1rem',color:s.c,marginBottom:14 }}>{s.n}</div>
                <div style={{ fontWeight:700,fontSize:'0.92rem',color:'#0F172A',marginBottom:6 }}>{s.title}</div>
                <div style={{ color:'#64748B',fontSize:'0.83rem',lineHeight:1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <div style={{
        background:'linear-gradient(135deg,#4F46E5 0%,#7C3AED 50%,#4F46E5 100%)',
        padding:'80px clamp(20px,5vw,64px)',textAlign:'center',position:'relative',overflow:'hidden',
      }}>
        <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,0.06) 1.5px,transparent 1.5px)',backgroundSize:'28px 28px',pointerEvents:'none' }} />
        <div style={{ position:'absolute',top:'10%',left:'8%',width:300,height:300,background:'rgba(255,255,255,0.04)',borderRadius:'50%',filter:'blur(60px)',pointerEvents:'none' }} />
        <div style={{ position:'absolute',bottom:'5%',right:'8%',width:280,height:280,background:'rgba(255,255,255,0.04)',borderRadius:'50%',filter:'blur(60px)',pointerEvents:'none' }} />
        <div style={{ position:'relative',zIndex:1,maxWidth:560,margin:'0 auto' }}>
          <div style={{ fontSize:'2.2rem',marginBottom:14 }}>🎟️</div>
          <h2 style={{ color:'#fff',fontSize:'clamp(1.8rem,4vw,2.8rem)',fontWeight:800,letterSpacing:'-0.02em',marginBottom:12,lineHeight:1.2 }}>
            Spots are filling up fast.<br />Grab your pass today.
          </h2>
          <p style={{ color:'rgba(255,255,255,0.7)',fontSize:'1rem',lineHeight:1.8,marginBottom:36,maxWidth:400,margin:'0 auto 36px' }}>
            Select your events, pay securely via UPI, and get your unique QR code after verification.
          </p>
          <div style={{ display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap' }}>
            <Link to="/register" style={{
              display:'inline-flex',alignItems:'center',gap:8,
              background:'#fff',color:'#4F46E5',
              padding:'14px 32px',borderRadius:12,
              fontWeight:800,fontSize:'1rem',textDecoration:'none',
              boxShadow:'0 6px 20px rgba(0,0,0,0.2)',
            }}>
              Register Now <ArrowRight size={17} />
            </Link>
            <Link to="/login" style={{
              display:'inline-flex',alignItems:'center',
              background:'rgba(255,255,255,0.1)',border:'1.5px solid rgba(255,255,255,0.25)',
              color:'rgba(255,255,255,0.85)',padding:'14px 24px',borderRadius:12,
              fontWeight:600,fontSize:'0.95rem',textDecoration:'none',
            }}>
              Already registered?
            </Link>
          </div>
        </div>
      </div>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer style={{ background:'#0F172A',padding:'28px clamp(20px,5vw,64px)',borderTop:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth:1020,margin:'0 auto',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12 }}>
          <div style={{ display:'flex',alignItems:'center',gap:10 }}>
            <IgniteLogo size={28} />
            <div>
              <div style={{ fontWeight:800,fontSize:'0.95rem',color:'#fff',letterSpacing:'-0.3px' }}>IGNITE <span style={{ color:'#818CF8' }}>2026</span></div>
              <div style={{ color:'rgba(255,255,255,0.3)',fontSize:'0.72rem',marginTop:2 }}>Annual Tech & Cultural Fest · Aug 15–17</div>
            </div>
          </div>
          <div style={{ display:'flex',gap:20 }}>
            <Link to="/register" style={{ color:'rgba(255,255,255,0.4)',fontSize:'0.8rem',textDecoration:'none' }}>Register</Link>
            <Link to="/login"    style={{ color:'rgba(255,255,255,0.4)',fontSize:'0.8rem',textDecoration:'none' }}>Sign In</Link>
            <a href="#schedule"  style={{ color:'rgba(255,255,255,0.4)',fontSize:'0.8rem',textDecoration:'none' }}>Schedule</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
