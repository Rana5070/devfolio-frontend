import { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { FaChevronDown, FaBriefcase, FaCalendarAlt } from 'react-icons/fa';
import { experience } from '../data/portfolioData';
import './Experience.css';

export default function Experience() {
  const [expanded, setExpanded] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="experience" className="exp-section" ref={ref}>
      <div className="container exp-inner">
        {/* Left: Timeline */}
        <motion.div initial={{ opacity:0, x:-40 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.7 }}>
          <div className="section-label">Career</div>
          <h2 className="section-title">My <span className="accent">Journey</span></h2>
          <p className="section-desc" style={{ marginBottom:'2.5rem' }}>
            Leadership, marketing, and real-world experience built alongside my CS degree.
          </p>
          <div className="exp-timeline">
            {experience.map((ex, i) => (
              <motion.div key={ex.id} className={`exp-item${expanded===i?' expanded':''}`}
                initial={{ opacity:0, y:20 }} animate={inView?{opacity:1,y:0}:{}}
                transition={{ delay:i*.1 }}>
                <div className="exp-dot-col">
                  <div className="exp-dot" />
                  {i < experience.length-1 && <div className="exp-line" />}
                </div>
                <div className="exp-content">
                  <button className="exp-header" onClick={() => setExpanded(expanded===i?-1:i)}>
                    <div className="exp-header-left">
                      <span className="exp-period"><FaCalendarAlt /> {ex.period}</span>
                      <h3 className="exp-role">{ex.role}</h3>
                      <span className="exp-company">{ex.company}</span>
                    </div>
                    <div className="exp-header-right">
                      <span className={`exp-type exp-${ex.type.toLowerCase().replace(/\s/g,'')}`}>{ex.type}</span>
                      <FaChevronDown className={`exp-chevron${expanded===i?' rotated':''}`} />
                    </div>
                  </button>
                  <AnimatePresence>
                    {expanded===i && (
                      <motion.div className="exp-body"
                        initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }}
                        exit={{ height:0, opacity:0 }} transition={{ duration:.3 }}>
                        <div className="exp-body-inner">
                          <p className="exp-desc">{ex.desc}</p>
                          <div className="exp-tags">{ex.tags.map(t=><span key={t} className="svc-tag">{t}</span>)}</div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right: Image placeholder */}
        <motion.div initial={{ opacity:0, x:40 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.7, delay:.15 }}
          className="exp-visual">
          <div className="exp-visual-card">
            <div className="exp-visual-glow" />
            <div className="exp-illustration">
              <motion.div className="exp-ring exp-ring-lg" animate={{ rotate:360 }} transition={{ duration:28, repeat:Infinity, ease:'linear' }} />
              <motion.div className="exp-ring exp-ring-md" animate={{ rotate:-360 }} transition={{ duration:20, repeat:Infinity, ease:'linear' }} />
              <div className="exp-center">
                <FaBriefcase className="exp-icon" />
                <span className="exp-yr">2+ Yrs</span>
                <span className="exp-yr-label">Experience</span>
              </div>
            </div>
            <div className="exp-vstats">
              {[{n:'3+',l:'Roles'},{n:'2+',l:'Industries'},{n:'10+',l:'Projects'}].map(s=>(
                <div key={s.l} className="exp-vstat">
                  <span className="exp-vnum">{s.n}</span>
                  <span className="exp-vlab">{s.l}</span>
                </div>
              ))}
            </div>
            {/* ← Place your animated image here */}
            <div className="exp-img-placeholder">
              <FaBriefcase className="ph-icon" />
              <p>Your animated illustration goes here</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
