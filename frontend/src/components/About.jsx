import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { FaMapMarkerAlt, FaEnvelope, FaPhone, FaUniversity, FaDownload, FaCode } from 'react-icons/fa';
import { personalInfo, education, cvData } from '../data/portfolioData';
import { useCountUp } from '../hooks/useCountUp';
import { generateCV } from '../hooks/useCVGenerator';
import profileImg from '../assets/profile.png';
import './About.css';

function StatCard({ num, suffix, label }) {
  const { count, ref } = useCountUp(num, 2000);
  return (
    <motion.div className="about-stat" ref={ref} whileHover={{ y:-3 }}>
      <span className="about-stat-num">{count}{suffix}</span>
      <span className="about-stat-label">{label}</span>
    </motion.div>
  );
}

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="about" className="about-section" ref={ref}>
      <div className="container about-inner">
        {/* Left: Profile card */}
        <motion.div initial={{ opacity:0, x:-40 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.7 }}>
          <div className="about-profile-card">
            <div className="about-card-glow" />
            <div className="about-img-wrap">
              <motion.img src={profileImg} alt="Rana Hamad" className="about-img"
                animate={{ y:[0,-8,0] }} transition={{ duration:5, repeat:Infinity, ease:'easeInOut' }} />
              <div className="about-img-ring" />
            </div>
            <h3 className="about-card-name">{personalInfo.name}</h3>
            <p className="about-card-title accent">{personalInfo.title}</p>
            <div className="about-info-list">
              <div className="about-info-row"><FaMapMarkerAlt className="ai-icon" />{personalInfo.location}</div>
              <div className="about-info-row"><FaEnvelope   className="ai-icon" />{personalInfo.email}</div>
              <div className="about-info-row"><FaPhone      className="ai-icon" />{personalInfo.phone}</div>
              <div className="about-info-row"><FaUniversity className="ai-icon" />FAST NUCES, Faisalabad</div>
            </div>
            <div className="about-stats-grid">
              {personalInfo.aboutStats.map(s => <StatCard key={s.label} {...s} />)}
            </div>
            <button className="btn-green about-cv-btn" onClick={generateCV}>
              <FaDownload /> Download CV
            </button>
          </div>
        </motion.div>

        {/* Right: Story + Education */}
        <motion.div initial={{ opacity:0, x:40 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.7, delay:.1 }}>
          <div className="section-label">About Me</div>
          <h2 className="section-title">Passionate About <span className="accent">Building Things</span></h2>
          <div className="about-bio">
            <p>I'm a Computer Science student at FAST NUCES Faisalabad with a strong passion for full-stack web development, artificial intelligence, and workflow automation. I love turning complex problems into elegant digital solutions.</p>
            <p>My journey started with competitive sports — I was the hockey team captain at Punjab Daanish School — which taught me leadership, teamwork, and resilience. I bring that same competitive drive to every project I build.</p>
            <p>Currently I'm deep-diving into AI/ML, building automation systems with n8n, and crafting production-ready web applications. When I'm not coding, I'm probably managing FAST NUCES basketball or exploring the latest in AI research.</p>
          </div>

          {/* Education timeline */}
          <div className="edu-section">
            <h3 className="edu-heading"><FaUniversity /> Education</h3>
            <div className="edu-timeline">
              {education.map((ed, i) => (
                <motion.div key={i} className="edu-item"
                  initial={{ opacity:0, y:20 }} animate={inView?{opacity:1,y:0}:{}}
                  transition={{ delay:.2 + i*.12 }}>
                  <div className="edu-dot" />
                  <div className="edu-content">
                    <span className="edu-period">{ed.period}</span>
                    <strong className="edu-degree">{ed.degree}</strong>
                    <span className="edu-school">{ed.school}</span>
                    <span className="edu-note">{ed.note}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
