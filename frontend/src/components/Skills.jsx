import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { skillBars, techGrid } from '../data/portfolioData';
import './Skills.css';

function SkillBar({ name, pct, Icon, color, index, inView }) {
  return (
    <motion.div className="skill-item"
      initial={{ opacity:0, x:-20 }} animate={inView?{opacity:1,x:0}:{}}
      transition={{ duration:.5, delay:index*.08 }}>
      <div className="skill-meta">
        <div className="skill-name-row">
          <div className="skill-icon-box" style={{ background:`${color}14`, border:`1px solid ${color}25` }}>
            <Icon style={{ color, fontSize:'.9rem' }} />
          </div>
          <span className="skill-name">{name}</span>
        </div>
        <span className="skill-pct" style={{ color }}>{pct}%</span>
      </div>
      <div className="skill-track">
        <motion.div className="skill-fill"
          style={{ background:`linear-gradient(90deg, ${color}88, ${color})` }}
          initial={{ width:0 }}
          animate={inView?{ width:`${pct}%` }:{ width:0 }}
          transition={{ duration:1.2, delay:index*.08+.2, ease:[.4,0,.2,1] }}
        />
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="skills" className="skills-section" ref={ref}>
      <div className="container skills-inner">
        {/* Left: bars */}
        <motion.div initial={{ opacity:0, x:-40 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.7 }}>
          <div className="section-label">My Expertise</div>
          <h2 className="section-title">Technical <span className="accent">Skills</span></h2>
          <p className="section-desc" style={{ marginBottom:'2rem' }}>
            A battle-tested stack built through real projects, internships, and continuous learning at FAST NUCES.
          </p>
          <div className="skill-bars-list">
            {skillBars.map((sk, i) => (
              <SkillBar key={sk.name} {...sk} index={i} inView={inView} />
            ))}
          </div>
        </motion.div>

        {/* Right: tech grid */}
        <motion.div initial={{ opacity:0, x:40 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.7, delay:.15 }}>
          <div className="section-label">Tech Stack</div>
          <h2 className="section-title">Tools I <span className="accent">Work With</span></h2>
          <p className="section-desc" style={{ marginBottom:'2rem' }}>
            Constantly expanding my toolkit to stay current with industry trends and best practices.
          </p>
          <div className="tech-grid">
            {techGrid.map(({ Icon, label, color }, i) => (
              <motion.div key={label} className="tech-grid-item"
                initial={{ opacity:0, scale:.8 }} animate={inView?{opacity:1,scale:1}:{}}
                transition={{ delay:i*.04+.1, duration:.35 }}
                whileHover={{ y:-4, borderColor: color, boxShadow:`0 8px 24px ${color}22` }}>
                <Icon style={{ color, fontSize:'1.5rem' }} />
                <span>{label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
