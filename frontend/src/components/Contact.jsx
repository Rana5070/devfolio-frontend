import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane,
  FaGithub, FaLinkedin, FaTwitter, FaCalendarAlt,
  FaExternalLinkAlt, FaShieldAlt, FaCheckCircle, FaSpinner, FaSignInAlt
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { contactAPI, configAPI } from '../services/api';
import AuthModal from './AuthModal';
import toast from 'react-hot-toast';
import './Contact.css';

const CONTACT_INFO = [
  { Icon: FaEnvelope,     label: 'Email',    val: 'ranahamadiftikhar@gmail.com', href: 'mailto:ranahamadiftikhar@gmail.com' },
  { Icon: FaPhone,        label: 'Phone',    val: '+92 307 1717541',             href: 'tel:+923071717541' },
  { Icon: FaMapMarkerAlt, label: 'Location', val: 'Faisalabad, Pakistan',        href: '#' },
];

const SOCIALS = [
  { Icon: FaGithub,   href: 'https://github.com/Rana5070',                                  label: 'GitHub'   },
  { Icon: FaLinkedin, href: 'https://www.linkedin.com/in/rana-hamad-iftikhar-0156b528a/',   label: 'LinkedIn' },
  { Icon: FaEnvelope, href: 'mailto:ranahamadiftikhar@gmail.com',                            label: 'Email'    },
];

export default function Contact() {
  const { currentUser } = useAuth();
  const [form,     setForm]     = useState({ firstName:'', lastName:'', email:'', phone:'', subject:'', message:'' });
  const [sent,     setSent]     = useState(false);
  const [formErr,  setFormErr]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [calUrl,   setCalUrl]   = useState('https://calendar.google.com/calendar/appointments/create');
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    configAPI.get().then(r => { if (r.data.calendarUrl) setCalUrl(r.data.calendarUrl); }).catch(() => {});
  }, []);

  const upd = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setFormErr(''); };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.message.trim()) return;
    setLoading(true);
    try {
      const payload = currentUser
        ? { ...form,
            email:     form.email     || currentUser.email,
            firstName: form.firstName || currentUser.name.split(' ')[0],
            lastName:  form.lastName  || currentUser.name.split(' ').slice(1).join(' ') || '.',
          }
        : form;
      await contactAPI.submit(payload);
      setSent(true);
      toast.success("Message sent! I'll reply within 24 hours.");
    } catch (err) {
      if (!navigator.onLine) {
        setFormErr('No internet connection. Please check your network.');
      } else {
        const msg = err.response?.data?.message;
        const status = err.response?.status;
        if (status >= 500) setFormErr('Server error. Please try again in a moment.');
        else if (status === 429) setFormErr('Too many messages sent. Please wait an hour.');
        else setFormErr(msg || 'Failed to send. Please try again.');
      }
    }
    setLoading(false);
  };

  const reset = () => {
    setSent(false);
    setForm({ firstName:'', lastName:'', email:'', phone:'', subject:'', message:'' });
  };

  return (
    <section id="contact" className="contact-section" ref={ref}>
      <div className="container">
        <motion.div className="section-header-center"
          initial={{ opacity:0, y:28 }} animate={inView?{opacity:1,y:0}:{}} transition={{ duration:.6 }}>
          <div className="section-label">Contact</div>
          <h2 className="section-title">Let's <span className="accent">Work Together</span></h2>
          <p className="section-desc" style={{ margin:'0 auto', textAlign:'center' }}>
            Have a project in mind? I'd love to hear from you. Every message is read personally and replied to within 24 hours.
          </p>
        </motion.div>

        <div className="contact-grid">
          {/* Left */}
          <motion.div initial={{ opacity:0, x:-30 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.6 }}>
            <h3 className="contact-sub-heading">Get In Touch</h3>
            <p className="contact-sub-text">
              Open to freelance projects, collaborations, and full-time opportunities in web development, AI, and automation.
            </p>

            <div className="contact-info-list">
              {CONTACT_INFO.map(({ Icon, label, val, href }) => (
                <a key={label} href={href} className="contact-info-item">
                  <div className="contact-info-icon"><Icon /></div>
                  <div>
                    <span className="contact-info-label">{label}</span>
                    <span className="contact-info-val">{val}</span>
                  </div>
                </a>
              ))}
            </div>

            {/* Calendar */}
            <a href={calUrl} target="_blank" rel="noreferrer" className="btn-outline contact-cal-btn">
              <FaCalendarAlt /> Book a Meeting <FaExternalLinkAlt style={{ fontSize:'.7rem' }} />
            </a>

            <div className="contact-socials">
              {SOCIALS.map(({ Icon, href, label }) => (
                <motion.a key={label} href={href} className="contact-social-btn"
                  aria-label={label} target="_blank" rel="noreferrer"
                  whileHover={{ y:-3, borderColor:'var(--green)' }}>
                  <Icon />
                </motion.a>
              ))}
            </div>

            <div className="contact-secure">
              <FaShieldAlt className="secure-icon" />
              <span>Your information is secure and never shared with third parties.</span>
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div initial={{ opacity:0, x:30 }} animate={inView?{opacity:1,x:0}:{}} transition={{ duration:.6, delay:.1 }}>
            {sent ? (
              <div className="contact-success">
                <motion.div className="contact-success-icon"
                  initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:300 }}>
                  <FaCheckCircle />
                </motion.div>
                <h3>Message Delivered!</h3>
                <p>
                  {currentUser
                    ? "Your message has been saved to my dashboard and I've been notified by email. I'll reply soon."
                    : "Your message has been saved and I've been notified by email. You'll also receive a confirmation email shortly."}
                </p>
                <div className="contact-success-actions">
                  <button className="btn-outline" onClick={reset}>Send Another</button>
                  {!currentUser && (
                    <button className="btn-green" onClick={() => setAuthOpen(true)}>Create Account</button>
                  )}
                </div>
              </div>
            ) : (
              <>
                {!currentUser && (
                  <div className="contact-login-hint">
                    <FaSignInAlt className="hint-icon" />
                    <span><strong>Sign in</strong> for direct dashboard messaging and faster replies</span>
                    <button className="btn-green hint-btn" onClick={() => setAuthOpen(true)}>Sign In</button>
                  </div>
                )}

                <form className="contact-form" onSubmit={handleSubmit}>
                  {!currentUser && (
                    <>
                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">First Name <span className="req">*</span></label>
                          <input className="form-input" name="firstName" value={form.firstName} onChange={upd} placeholder="Rana" required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Last Name <span className="req">*</span></label>
                          <input className="form-input" name="lastName" value={form.lastName} onChange={upd} placeholder="Hamad" required />
                        </div>
                      </div>
                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">Email <span className="req">*</span></label>
                          <input className="form-input" type="email" name="email" value={form.email} onChange={upd} placeholder="you@example.com" required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Phone</label>
                          <input className="form-input" name="phone" value={form.phone} onChange={upd} placeholder="+92 300 0000000" />
                        </div>
                      </div>
                    </>
                  )}
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <input className="form-input" name="subject" value={form.subject} onChange={upd} placeholder="Project inquiry, collaboration, job offer..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Message <span className="req">*</span></label>
                    <textarea className="form-textarea" name="message" value={form.message} onChange={upd}
                      placeholder="Tell me about your project, timeline, and budget..." required minLength={10} />
                  </div>
                  <AnimatePresence>
                    {formErr && (
                      <motion.div
                        className="contact-err-block"
                        initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }}
                        exit={{ opacity:0, y:-6 }} transition={{ duration:.2 }}
                      >
                        <span className="contact-err-icon">⚠</span>
                        <span>{formErr}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <button type="submit" className="btn-green contact-submit" disabled={loading}>
                    {loading
                      ? <><FaSpinner className="spin-anim" /> Sending...</>
                      : <><FaPaperPlane /> Send Message</>}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </section>
  );
}
