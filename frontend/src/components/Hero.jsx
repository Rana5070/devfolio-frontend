import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGithub, FaLinkedin, FaTwitter, FaArrowRight, FaMapMarkerAlt, FaEnvelope, FaDownload } from 'react-icons/fa';
import { Link } from 'react-scroll';
import profileImg from '../assets/profile.png';
import { personalInfo } from '../data/portfolioData';
import { useCountUp } from '../hooks/useCountUp';
import { generateCV } from '../hooks/useCVGenerator';
import './Hero.css';

/* ── Typing effect (from p3) ── */
function TypingEffect({ roles }) {
  const [idx, setIdx] = useState(0);
  const [display, setDisplay] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    const current = roles[idx];
    if (paused) { timer.current = setTimeout(() => { setPaused(false); setDeleting(true); }, 1800); return; }
    if (!deleting && display.length < current.length) {
      timer.current = setTimeout(() => setDisplay(current.slice(0, display.length + 1)), 65);
    } else if (!deleting && display.length === current.length) {
      setPaused(true);
    } else if (deleting && display.length > 0) {
      timer.current = setTimeout(() => setDisplay(display.slice(0, -1)), 38);
    } else if (deleting && display.length === 0) {
      setDeleting(false);
      setIdx(i => (i + 1) % roles.length);
    }
    return () => clearTimeout(timer.current);
  }, [display, deleting, paused, idx, roles]);

  return (
    <div className="hero-typing">
      <span className="accent">{display}</span>
      <span className="hero-cursor" />
    </div>
  );
}

/* ── Rolling text (from p2) ── */
function RollingText({ roles }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % roles.length), 2500);
    return () => clearInterval(t);
  }, [roles]);
  return (
    <div className="hero-rolling-wrap">
      <AnimatePresence mode="wait">
        <motion.span
          key={idx}
          className="hero-rolling-text accent"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        >
          {roles[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* ── Stat card ── */
function StatCard({ num, suffix, label }) {
  const { count, ref } = useCountUp(num, 2200);
  return (
    <motion.div className="hero-stat" ref={ref} whileHover={{ y: -3, borderColor: 'var(--green)' }}>
      <span className="hero-stat-num">{count}{suffix}</span>
      <span className="hero-stat-label">{label}</span>
    </motion.div>
  );
}

/* ── Floating particle ── */
function Particles() {
  const pts = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    dur: Math.random() * 4 + 3,
    delay: Math.random() * 3,
  }));
  return (
    <div className="particles" aria-hidden>
      {pts.map(p => (
        <span key={p.id} className="particle"
          style={{
            left: `${p.x}%`, top: `${p.y}%`, width: `${p.size}px`, height: `${p.size}px`,
            animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`
          }} />
      ))}
    </div>
  );
}

const containerV = { hidden: {}, visible: { transition: { staggerChildren: .1 } } };
const itemV = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: .7, ease: [.4, 0, .2, 1] } } };

export default function Hero() {
  return (
    <section id="home" className="hero-section">
      {/* Grid bg */}
      <div className="hero-grid" />
      <div className="hero-radial" />
      <Particles />

      <div className="container hero-inner">
        {/* ── LEFT ── */}
        <motion.div className="hero-left" variants={containerV} initial="hidden" animate="visible">
          {/* Status badge */}
          <motion.div className="hero-badge" variants={itemV}>
            <span className="badge-pulse" />
            Available for Projects
            <span className="badge-sep">·</span>
            <FaMapMarkerAlt className="badge-icon" />
            {personalInfo.location}
          </motion.div>

          {/* Greeting */}
          <motion.p className="hero-greeting" variants={itemV}>
            Hello, I'm
          </motion.p>

          {/* Name */}
          <motion.h1 className="hero-name" variants={itemV}>
            {personalInfo.name}
          </motion.h1>

          {/* Typing + Rolling combined */}
          <motion.div className="hero-titles" variants={itemV}>
            <TypingEffect roles={personalInfo.roles} />
          </motion.div>

          {/* Rolling subtitle from p2 */}
          <motion.div variants={itemV}>
            <RollingText roles={['Building the Web of Tomorrow', 'Creating AI-Powered Solutions', 'Automating with n8n', 'Turning Ideas into Reality']} />
          </motion.div>

          {/* Bio */}
          <motion.p className="hero-bio" variants={itemV}>
            {personalInfo.bio}
          </motion.p>

          {/* CTAs */}
          <motion.div className="hero-actions" variants={itemV}>
            <Link to="projects" smooth duration={700} offset={-70} className="btn-green">
              View My Work <FaArrowRight />
            </Link>
            <Link to="contact" smooth duration={700} offset={-70} className="btn-outline">
              Hire Me
            </Link>
            <button className="hero-cv-btn" onClick={generateCV}>
              <FaDownload /> CV
            </button>
          </motion.div>

          {/* Socials */}
          <motion.div className="hero-socials" variants={itemV}>
            <span className="socials-label">Find me on</span>
            {[
              { Icon: FaGithub, href: personalInfo.github, label: 'GitHub' },
              { Icon: FaLinkedin, href: personalInfo.linkedin, label: 'LinkedIn' },
              { Icon: FaEnvelope, href: `mailto:${personalInfo.email}`, label: 'Email' },
            ].map(({ Icon, href, label }) => (
              <motion.a key={label} href={href} className="hero-social" aria-label={label}
                target="_blank" rel="noreferrer"
                whileHover={{ y: -3, scale: 1.1 }} whileTap={{ scale: .95 }}>
                <Icon />
              </motion.a>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div className="hero-stats" variants={itemV}>
            {personalInfo.heroStats.map(s => (
              <StatCard key={s.label} num={s.num} suffix={s.suffix} label={s.label} />
            ))}
          </motion.div>
        </motion.div>

        {/* ── RIGHT — Profile Image ── */}
        <motion.div
          className="hero-right"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: .3, ease: [.4, 0, .2, 1] }}
        >
          <div className="hero-img-wrap">
            {/* Outer spinning ring */}
            <div className="img-ring img-ring-outer" />
            <div className="img-ring img-ring-inner" />

            {/* Glow blob */}
            <div className="img-glow" />

            {/* Hire-me spinner */}
            <div className="hire-ring" aria-hidden>
              <svg viewBox="0 0 100 100" width="100" height="100">
                <defs><path id="hirePath" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1-72,0" /></defs>
                <text style={{ fontSize: '8px', fill: 'var(--green)', fontFamily: 'Syne,sans-serif', fontWeight: 700 }}>
                  <textPath href="#hirePath" spacing="auto">HIRE ME · OPEN TO WORK · LET'S BUILD · </textPath>
                </text>
              </svg>
              <FaArrowRight className="hire-arrow" />
            </div>

            {/* Actual profile photo */}
            <motion.div
              className="profile-img-container"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <img src={profileImg} alt="Rana Hamad Iftikhar" className="profile-img" />
              <div className="profile-img-shadow" />
            </motion.div>

            {/* Floating tech tags */}
            <motion.div className="float-tag tag-1"
              animate={{ y: [0, -8, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>
              <FaGithub className="ft-icon" /> github.com/Rana5070
            </motion.div>
            <motion.div className="float-tag tag-2"
              animate={{ y: [0, -6, 0] }} transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: .5 }}>
              <span className="ft-dot" /> BS CS — FAST NUCES
            </motion.div>
            <motion.div className="float-tag tag-3"
              animate={{ y: [0, -9, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
              <FaMapMarkerAlt className="ft-icon" /> Faisalabad, PK
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div className="hero-scroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
        <div className="scroll-mouse"><div className="scroll-wheel" /></div>
        <span>Scroll</span>
      </motion.div>
    </section>
  );
}
