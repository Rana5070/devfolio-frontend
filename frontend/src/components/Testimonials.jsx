import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { FaStar, FaRegStar, FaChevronLeft, FaChevronRight, FaQuoteLeft, FaSmile, FaFrown, FaMeh, FaCheckCircle, FaPaperPlane, FaUser, FaEnvelope } from 'react-icons/fa';
import { ratingsAPI, testimonialsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCountUp } from '../hooks/useCountUp';
import toast from 'react-hot-toast';
import './Testimonials.css';

const DEMO = [
  { _id:'d1', user:{ name:'Ahmad Raza', avatar:'AR' }, score:5, comment:'Rana built our entire e-commerce platform from scratch. Outstanding attention to detail and clean code.' },
  { _id:'d2', user:{ name:'Sara Khan',  avatar:'SK' }, score:5, comment:'The n8n automation Rana set up saved us hours every week. Incredibly efficient and reliable.' },
  { _id:'d3', user:{ name:'Ali Hassan', avatar:'AH' }, score:4, comment:'Great React developer. Delivered the dashboard on time and with all requested features.' },
  { _id:'d4', user:{ name:'Zara Malik', avatar:'ZM' }, score:5, comment:'Rana is a true full-stack developer. His Python ML model exceeded our accuracy targets.' },
  { _id:'d5', user:{ name:'Omar Farooq',avatar:'OF' }, score:5, comment:'Professional, communicative, and technically excellent. Will definitely work together again.' },
  { _id:'d6', user:{ name:'Fatima Noor',avatar:'FN' }, score:4, comment:'The AI chatbot Rana developed integrated perfectly with our existing system.' },
];

function Stars({ score }) {
  return <div className="t-stars">{[1,2,3,4,5].map(n => n<=score ? <FaStar key={n} className="t-star filled" /> : <FaRegStar key={n} className="t-star" />)}</div>;
}

function StatCount({ num, suffix, label, Icon, colorCls }) {
  const { count, ref } = useCountUp(num, 2000);
  return (
    <motion.div className="ts-stat" ref={ref} whileHover={{ y:-3 }}>
      {Icon && <Icon className={`ts-stat-icon ${colorCls}`} />}
      <span className="ts-stat-num">{count}{suffix}</span>
      <span className="ts-stat-label">{label}</span>
    </motion.div>
  );
}

/* ── Submit Testimonial Form ── */
function SubmitTestimonialForm({ onClose }) {
  const [form, setForm] = useState({ clientName:'', clientEmail:'', clientTitle:'', clientCompany:'', content:'', rating:5 });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { currentUser } = useAuth();
  const upd = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (form.content.length < 20) { toast.error('Please write at least 20 characters.'); return; }
    setLoading(true);
    try {
      await testimonialsAPI.submit({
        ...form,
        clientName:  form.clientName  || currentUser?.name  || '',
        clientEmail: form.clientEmail || currentUser?.email || '',
      });
      setDone(true);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit.'); }
    setLoading(false);
  };

  if (done) return (
    <div className="ts-form-success">
      <FaCheckCircle className="ts-form-success-icon" />
      <h3>Thank You!</h3>
      <p>Your testimonial has been submitted for review. It will appear here once approved.</p>
      <button className="btn-green" onClick={onClose} style={{ marginTop:'1rem' }}>Close</button>
    </div>
  );

  return (
    <form className="ts-submit-form" onSubmit={submit}>
      <h3>Share Your Experience</h3>
      <p>Your feedback helps others and motivates me to keep improving.</p>
      {!currentUser && (
        <div className="form-row-2">
          <div className="form-group"><label>Full Name</label><input className="form-input" name="clientName" value={form.clientName} onChange={upd} placeholder="Your name" required /></div>
          <div className="form-group"><label>Email</label><input className="form-input" type="email" name="clientEmail" value={form.clientEmail} onChange={upd} placeholder="your@email.com" required /></div>
        </div>
      )}
      <div className="form-row-2">
        <div className="form-group"><label>Your Title</label><input className="form-input" name="clientTitle" value={form.clientTitle} onChange={upd} placeholder="e.g. CEO" /></div>
        <div className="form-group"><label>Company</label><input className="form-input" name="clientCompany" value={form.clientCompany} onChange={upd} placeholder="Company name" /></div>
      </div>
      <div className="form-group">
        <label>Rating</label>
        <div className="ts-rating-row">
          {[1,2,3,4,5].map(n => (
            <button key={n} type="button" className={`ts-rate-star${n<=form.rating?' filled':''}`}
              onClick={() => setForm(p=>({...p,rating:n}))}>
              {n<=form.rating ? <FaStar/> : <FaRegStar/>}
            </button>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label>Your Testimonial</label>
        <textarea className="form-textarea" name="content" value={form.content} onChange={upd}
          placeholder="Tell others about your experience working with Rana..." required minLength={20} />
      </div>
      <button type="submit" className="btn-green" disabled={loading} style={{ display:'flex',alignItems:'center',gap:'8px' }}>
        {loading ? <span className="spin-anim" style={{fontSize:'.9rem'}}>...</span> : <><FaPaperPlane /> Submit Testimonial</>}
      </button>
    </form>
  );
}

export default function Testimonials() {
  const [ratings,  setRatings]  = useState([]);
  const [stats,    setStats]    = useState({ avg:4.9, happy:5, unhappy:0, neutral:0, total:5 });
  const [page,     setPage]     = useState(0);
  const [showForm, setShowForm] = useState(false);
  const { currentUser }         = useAuth();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const PER = 3;

  useEffect(() => {
    ratingsAPI.getPublic()
      .then(r => { setRatings(r.data.ratings?.length ? r.data.ratings : DEMO); if (r.data.stats?.total>0) setStats(r.data.stats); })
      .catch(() => setRatings(DEMO));
  }, []);

  const totalPages = Math.ceil(ratings.length / PER);
  const visible    = ratings.slice(page*PER, page*PER+PER);

  return (
    <section id="testimonials" className="ts-section" ref={ref}>
      <div className="container">
        <motion.div className="section-header-center"
          initial={{ opacity:0, y:28 }} animate={inView?{opacity:1,y:0}:{}} transition={{ duration:.6 }}>
          <div className="section-label">Testimonials</div>
          <h2 className="section-title">What Clients <span className="accent">Say</span></h2>
          <p className="section-desc" style={{ margin:'0 auto', textAlign:'center' }}>
            Real feedback from real clients. Every project built on trust, communication, and quality.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div className="ts-stats"
          initial={{ opacity:0, y:20 }} animate={inView?{opacity:1,y:0}:{}} transition={{ delay:.1 }}>
          <StatCount num={Math.round(parseFloat(stats.avg||4.9)*10)/10} suffix="★" label="Avg Rating" />
          <StatCount num={stats.happy||5}   suffix="" label="Happy Clients"  Icon={FaSmile} colorCls="happy"   />
          <StatCount num={stats.total||5}   suffix="" label="Total Reviews"  Icon={FaMeh}   colorCls="neutral" />
          <StatCount num={stats.unhappy||0} suffix="" label="Unhappy"        Icon={FaFrown} colorCls="unhappy" />
        </motion.div>

        {/* Carousel */}
        <div className="ts-carousel">
          <AnimatePresence mode="wait">
            <motion.div key={page} className="ts-grid"
              initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }}
              exit={{ opacity:0, x:-30 }} transition={{ duration:.35 }}>
              {visible.map((r, i) => (
                <motion.div key={r._id} className="ts-card"
                  initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                  transition={{ delay:i*.08 }} whileHover={{ y:-5 }}>
                  <FaQuoteLeft className="ts-quote" />
                  <p className="ts-comment">{r.comment || 'Outstanding experience — highly professional and skilled.'}</p>
                  <div className="ts-footer">
                    <div className="ts-user">
                      <div className="ts-avatar">{r.user?.avatar || r.user?.name?.[0] || 'C'}</div>
                      <div>
                        <strong>{r.user?.name || 'Client'}</strong>
                        {r.user?.company && <span>{r.user.company}</span>}
                      </div>
                    </div>
                    <Stars score={r.score} />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {totalPages > 1 && (
            <div className="ts-controls">
              <button className="ts-ctrl" onClick={() => setPage(p=>(p-1+totalPages)%totalPages)} aria-label="Previous"><FaChevronLeft /></button>
              <div className="ts-dots">
                {Array.from({length:totalPages}).map((_,i) => (
                  <button key={i} className={`ts-dot${page===i?' active':''}`} onClick={() => setPage(i)} />
                ))}
              </div>
              <button className="ts-ctrl" onClick={() => setPage(p=>(p+1)%totalPages)} aria-label="Next"><FaChevronRight /></button>
            </div>
          )}
        </div>

        {/* CTA to submit testimonial */}
        <AnimatePresence>
          {!showForm ? (
            <motion.div className="ts-cta" initial={{ opacity:0 }} animate={{ opacity:1 }}>
              <div className="ts-cta-left">
                <FaSmile className="ts-cta-icon" />
                <div>
                  <strong>Worked with Rana?</strong>
                  <p>Share your experience and help others discover great work.</p>
                </div>
              </div>
              <button className="btn-green ts-cta-btn" onClick={() => setShowForm(true)}>
                <FaPaperPlane /> Leave a Review
              </button>
            </motion.div>
          ) : (
            <motion.div className="ts-form-wrap"
              initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-20 }}>
              <div className="ts-form-header">
                <h3>Leave a Review</h3>
                <button className="ts-form-close" onClick={() => setShowForm(false)}><FaChevronLeft /> Back</button>
              </div>
              <SubmitTestimonialForm onClose={() => setShowForm(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
