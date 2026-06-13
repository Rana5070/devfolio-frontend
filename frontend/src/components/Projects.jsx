import { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { FaGithub, FaExternalLinkAlt, FaStar, FaFilter } from 'react-icons/fa';
import { projects, projectCategories } from '../data/portfolioData';
import './Projects.css';

export default function Projects() {
  const [filter, setFilter] = useState('All');
  const [hovered, setHovered] = useState(null);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const visible = filter === 'All'
    ? projects
    : projects.filter(p => p.category === filter);

  return (
    <section id="projects" className="projects-section" ref={ref}>
      <div className="container">

        {/* Header */}
        <motion.div className="projects-top"
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: .6 }}>
          <div>
            <div className="section-label">Portfolio</div>
            <h2 className="section-title">
              Featured <span className="accent">Projects</span>
            </h2>
            <p className="proj-sub">
              Real-world projects deployed on Netlify. Click any link to visit live.
            </p>
          </div>
          <a href="https://github.com/Rana5070" target="_blank" rel="noreferrer" className="btn-outline">
            <FaGithub /> All Repos
          </a>
        </motion.div>

        {/* Filter pills */}
        <motion.div className="proj-filter"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: .2 }}>
          <FaFilter className="filter-icon" />
          <div className="filter-pills">
            {projectCategories.map(cat => (
              <button
                key={cat}
                className={`filter-pill${filter === cat ? ' active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Grid */}
        <div className="projects-grid">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: .92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: .92 }}
                transition={{ duration: .35, delay: i * .07 }}
                className={`project-card${hovered === p.id ? ' hovered' : ''}${p.featured ? ' featured' : ''}`}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* ── Image ── */}
                <div className="project-img-wrap">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="project-img"
                    loading="lazy"
                  />

                  {p.featured && (
                    <div className="project-featured-badge">
                      <FaStar /> Featured
                    </div>
                  )}

                  {/* Hover overlay with direct action buttons */}
                  <div className="project-img-overlay">
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-green overlay-btn"
                      onClick={e => e.stopPropagation()}
                    >
                      <FaExternalLinkAlt /> Live Demo
                    </a>
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline overlay-btn"
                      onClick={e => e.stopPropagation()}
                    >
                      <FaGithub /> Code
                    </a>
                  </div>

                  {/* Netlify badge */}
                  <div className="netlify-badge">
                    <span className="netlify-dot" />
                    Netlify
                  </div>
                </div>

                {/* ── Body ── */}
                <div className="project-body">
                  <div className="project-body-top">
                    <span className="svc-tag">{p.category}</span>
                    <span className="proj-year">{p.year}</span>
                  </div>
                  <h3 className="project-title">{p.title}</h3>
                  <p className="project-desc">{p.desc}</p>
                  <div className="project-tags">
                    {p.tags.map(t => (
                      <span key={t} className="project-tag">{t}</span>
                    ))}
                  </div>
                  <div className="project-links">
                    <a
                      href={p.github}
                      className="project-link"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaGithub /> Source Code
                    </a>
                    <a
                      href={p.live}
                      className="project-link project-link--green"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaExternalLinkAlt /> Live Site
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
