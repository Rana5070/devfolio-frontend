import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import { services } from '../data/portfolioData';
import './Services.css';


export default function Services() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section id="services" className="services-section" ref={ref}>
      <div className="container">
        <motion.div className="section-header-center"
          initial={{ opacity: 0, y: 28 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: .6 }}>
          <div className="section-label">What I Do</div>
          <h2 className="section-title">Services I <span className="accent">Provide</span></h2>
          <p className="section-desc" style={{ margin: '0 auto', textAlign: 'center' }}>
            From intelligent web applications to AI-powered automation — delivering end-to-end solutions that drive real business impact.
          </p>
        </motion.div>

        <div className="services-grid">
          {services.map((svc, i) => (
            <motion.div key={svc.id} className="service-card"
              initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: .5, delay: i * .08 }}
              whileHover={{ y: -6, borderColor: svc.color }}>
              <div className="service-card-top">
                <div className="svc-icon-wrap" style={{ background: `${svc.color}14`, border: `1px solid ${svc.color}30` }}>
                  <svc.Icon style={{ color: svc.color, fontSize: '1.35rem' }} />
                </div>
                <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="svc-title">{svc.title}</h3>
              <p className="svc-desc">{svc.description}</p>
              <div className="svc-tags">
                {svc.tags.map(t => <span key={t} className="svc-tag">{t}</span>)}
              </div>
              <button className="svc-link" href="">
                Learn more <FaArrowRight style={{ fontSize: '.75rem' }} />
              </button>
              <div className="svc-glow" style={{ background: `radial-gradient(circle, ${svc.color}18, transparent 70%)` }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
