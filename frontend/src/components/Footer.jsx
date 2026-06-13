import { motion } from 'framer-motion';
import { Link } from 'react-scroll';
import { FaGithub, FaLinkedin, FaEnvelope, FaPhone, FaMapMarkerAlt, FaArrowUp, FaCode } from 'react-icons/fa';
import { personalInfo } from '../data/portfolioData';
import { generateCV } from '../hooks/useCVGenerator';
import './Footer.css';

const LINKS = ['Home','Services','Projects','Skills','About','Experience','Contact'];
const SERVICES = ['Full-Stack Dev','AI Development','Machine Learning','n8n Automation','Cloud & DevOps'];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-inner">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">Dev<span className="accent">Folio</span><span className="footer-logo-dot">.</span></div>
            <p className="footer-tagline">{personalInfo.bio.slice(0, 110)}...</p>
            <div className="footer-socials">
              {[
                { Icon:FaGithub,   href:personalInfo.github,  label:'GitHub' },
                { Icon:FaLinkedin, href:personalInfo.linkedin, label:'LinkedIn' },
                { Icon:FaEnvelope, href:`mailto:${personalInfo.email}`, label:'Email' },
              ].map(({ Icon, href, label }) => (
                <motion.a key={label} href={href} className="footer-social" aria-label={label}
                  target="_blank" rel="noreferrer" whileHover={{ y:-3 }}>
                  <Icon />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="footer-col">
            <h4 className="footer-col-title">Quick Links</h4>
            <ul className="footer-links">
              {LINKS.map(name => (
                <li key={name}>
                  <Link to={name.toLowerCase()} smooth duration={700} offset={-70} className="footer-link">{name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="footer-col">
            <h4 className="footer-col-title">Services</h4>
            <ul className="footer-links">
              {SERVICES.map(s => <li key={s}><span className="footer-link">{s}</span></li>)}
            </ul>
          </div>

          {/* Contact info */}
          <div className="footer-col">
            <h4 className="footer-col-title">Contact</h4>
            <div className="footer-contact-list">
              <a href={`mailto:${personalInfo.email}`} className="footer-contact-item"><FaEnvelope className="fci" />{personalInfo.email}</a>
              <a href={`tel:${personalInfo.phone}`}    className="footer-contact-item"><FaPhone    className="fci" />{personalInfo.phone}</a>
              <span className="footer-contact-item"><FaMapMarkerAlt className="fci" />{personalInfo.location}</span>
              <div className="footer-available"><span className="fa-dot" /> Available for Projects</div>
            </div>
            <button className="footer-cv-btn" onClick={generateCV}><FaCode /> Download CV</button>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-copy">&copy; {year} Rana Hamad Iftikhar — DevFolio. Built with React, Node.js &amp; passion.</p>
          <div className="footer-bottom-links">
            <span className="fbl">Privacy Policy</span>
            <span className="fbl-sep">·</span>
            <span className="fbl">Terms of Service</span>
          </div>
          <motion.button className="scroll-top" onClick={() => window.scrollTo({ top:0, behavior:'smooth' })}
            whileHover={{ y:-3, scale:1.05 }} whileTap={{ scale:.95 }} aria-label="Back to top">
            <FaArrowUp />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
