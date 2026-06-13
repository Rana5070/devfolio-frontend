import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaTimes, FaPaperPlane, FaStar, FaRegStar,
  FaSmile, FaFrown, FaMeh, FaCheckCircle, FaInbox,
  FaChartBar, FaSpinner, FaCalendarAlt, FaExternalLinkAlt,
  FaEnvelope, FaComments, FaTrash, FaCheck, FaTachometerAlt,
  FaUsers, FaReply, FaCircle, FaExclamationTriangle,
  FaWifi, FaLock, FaServer,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { messagesAPI, ratingsAPI, contactAPI, configAPI, testimonialsAPI } from '../services/api';
import toast from 'react-hot-toast';
import './Dashboard.css';

/* ─────────────────────────────────────────────────────────
   UTIL — extract a friendly error message from axios errors
───────────────────────────────────────────────────────── */
function getErrorMessage(err) {
  if (!navigator.onLine) return { msg: 'No internet connection. Please check your network.', type: 'network' };
  const status = err?.response?.status;
  const serverMsg = err?.response?.data?.message;
  if (serverMsg) return { msg: serverMsg, type: status >= 500 ? 'server' : 'client' };
  if (status === 401) return { msg: 'Session expired. Please sign in again.', type: 'auth' };
  if (status === 403) return { msg: 'You don\'t have permission to do this.', type: 'auth' };
  if (status === 404) return { msg: 'Resource not found. Please refresh and try again.', type: 'client' };
  if (status === 429) return { msg: 'Too many requests. Please slow down and try again.', type: 'client' };
  if (status >= 500) return { msg: 'Server error. Please try again in a moment.', type: 'server' };
  return { msg: 'Something went wrong. Please try again.', type: 'unknown' };
}

/* ─────────────────────────────────────────────────────────
   INLINE ERROR BANNER — styled, not plain toast
───────────────────────────────────────────────────────── */
function ErrorBanner({ message, type, onDismiss }) {
  if (!message) return null;
  const icon = type === 'network' ? <FaWifi /> : type === 'auth' ? <FaLock /> : type === 'server' ? <FaServer /> : <FaExclamationTriangle />;
  return (
    <motion.div
      className={`err-banner err-${type}`}
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.22 }}
    >
      <span className="err-icon">{icon}</span>
      <span className="err-text">{message}</span>
      {onDismiss && <button className="err-dismiss" onClick={onDismiss}><FaTimes /></button>}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────
   STARS WIDGET
───────────────────────────────────────────────────────── */
function Stars({ value, onChange, readonly }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button"
          className={`star-btn${n <= (hover || value) ? ' filled' : ''}`}
          onMouseEnter={() => !readonly && setHover(n)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => !readonly && onChange?.(n)}
          disabled={readonly}>
          {n <= (hover || value) ? <FaStar /> : <FaRegStar />}
        </button>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   MESSAGE THREAD
   FIX: mine/theirs determined by comparing currentUser.id
        against BOTH m.from._id (populated) and m.from (string)
        using String() so ObjectId ≡ string comparison works.
───────────────────────────────────────────────────────── */
function MessageThread({ partnerId, partnerName, partnerAvatar }) {
  const { currentUser, socket } = useAuth();
  const [msgs,    setMsgs]    = useState([]);
  const [text,    setText]    = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typing,  setTyping]  = useState(false);
  const [sendErr, setSendErr] = useState('');
  const bottomRef = useRef(null);
  const typingRef = useRef(null);

  // Canonical ID of the logged-in user (always a string)
  const myId = String(currentUser?.id || currentUser?._id || '');

  const load = useCallback(async () => {
    try {
      const r = await messagesAPI.getThread(partnerId);
      setMsgs(r.data.messages || []);
    } catch (err) {
      const { msg } = getErrorMessage(err);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [partnerId]);

  useEffect(() => { load(); }, [load]);

  // Real-time new messages via socket events
  useEffect(() => {
    const handle = e => {
      const m = e.detail;
      // Accept message if it belongs to this conversation
      const fromId = String(m.from?._id || m.from || '');
      const toId   = String(m.to?._id   || m.to   || '');
      if (fromId === String(partnerId) || toId === String(partnerId) ||
          fromId === myId              || toId === myId) {
        setMsgs(prev => {
          // Deduplicate by _id
          const exists = prev.some(x => String(x._id) === String(m._id));
          return exists ? prev : [...prev, m];
        });
      }
    };
    window.addEventListener('new_socket_message', handle);
    window.addEventListener('message_sent',       handle);
    return () => {
      window.removeEventListener('new_socket_message', handle);
      window.removeEventListener('message_sent',       handle);
    };
  }, [partnerId, myId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs.length]);

  useEffect(() => {
    if (!socket) return;
    socket.on('user_typing',      () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));
    return () => { socket.off('user_typing'); socket.off('user_stop_typing'); };
  }, [socket]);

  const handleInput = e => {
    setText(e.target.value);
    setSendErr('');
    if (socket) {
      socket.emit('typing', { toId: partnerId });
      clearTimeout(typingRef.current);
      typingRef.current = setTimeout(() => socket.emit('stop_typing', { toId: partnerId }), 1200);
    }
  };

  const send = async e => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSendErr('');
    setSending(true);
    try {
      const toId = currentUser.role === 'client' ? undefined : partnerId;
      await messagesAPI.send(toId, text.trim());
      setText('');
    } catch (err) {
      const { msg } = getErrorMessage(err);
      setSendErr(msg);
    } finally {
      setSending(false);
    }
  };

  const fmt = iso => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // ── KEY FIX: determine bubble side ──────────────────────
  const isMine = m => {
    const fromId = String(m.from?._id || m.from || '');
    return fromId === myId;
  };

  if (loading) return (
    <div className="dash-loader">
      <FaSpinner className="spin-anim" />
      <span>Loading messages...</span>
    </div>
  );

  return (
    <div className="msg-thread">
      {/* Header */}
      <div className="msg-header">
        <div className="msg-av">{partnerAvatar}</div>
        <div>
          <strong>{partnerName}</strong>
          <span className="msg-online"><FaCircle /> Active now</span>
        </div>
      </div>

      {/* Messages */}
      <div className="msg-list">
        {msgs.length === 0 && (
          <div className="dash-empty">
            <FaComments />
            <p>No messages yet — say hello!</p>
          </div>
        )}

        {msgs.map(m => {
          const mine = isMine(m);
          return (
            <div key={m._id || m.id} className={`bubble-wrap ${mine ? 'mine' : 'theirs'}`}>
              {/* Avatar shown for other person only */}
              {!mine && (
                <div className="bubble-av">{partnerAvatar}</div>
              )}
              <div className="bubble-col">
                <div className="bubble">{m.text}</div>
                <span className="bubble-time">{fmt(m.createdAt)}</span>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {typing && (
          <div className="bubble-wrap theirs">
            <div className="bubble-av">{partnerAvatar}</div>
            <div className="bubble-col">
              <div className="bubble typing">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Send error */}
      <AnimatePresence>
        {sendErr && (
          <ErrorBanner message={sendErr} type="client" onDismiss={() => setSendErr('')} />
        )}
      </AnimatePresence>

      {/* Input */}
      <form className="msg-input-row" onSubmit={send}>
        <input
          className="dash-input"
          value={text}
          onChange={handleInput}
          placeholder="Type a message..."
          disabled={sending}
        />
        <button type="submit" className="msg-send" disabled={!text.trim() || sending}>
          {sending ? <FaSpinner className="spin-anim" /> : <FaPaperPlane />}
        </button>
      </form>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   CALENDAR TAB
───────────────────────────────────────────────────────── */
function CalendarTab() {
  const [url, setUrl] = useState('');
  useEffect(() => {
    configAPI.get().then(r => setUrl(r.data.calendarUrl || '')).catch(() => {});
  }, []);
  const href = url || 'https://calendar.google.com/calendar/appointments/create';
  return (
    <div className="cal-tab">
      <div className="cal-header">
        <div className="cal-icon"><FaCalendarAlt /></div>
        <div>
          <h3>Book a Meeting</h3>
          <p>Schedule a call on available slots via Google Calendar.</p>
        </div>
      </div>
      <ol className="cal-steps">
        {['Click the button below', 'Pick an available time slot', 'Enter your name and email', 'Confirm — get a calendar invite by email'].map((s, i) => (
          <li key={i} className="cal-step">
            <span className="cal-n">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <a href={href} target="_blank" rel="noreferrer" className="btn-green cal-btn">
        <FaCalendarAlt /> Open Scheduler <FaExternalLinkAlt style={{ fontSize: '.7rem' }} />
      </a>
      <p className="cal-note">Opens Google Calendar. No account required to book.</p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   CLIENT DASHBOARD
   FIX: proper error handling on rating submit with inline
        banner, not just a plain toast
───────────────────────────────────────────────────────── */
function ClientDashboard() {
  const [tab,     setTab]     = useState('messages');
  const [rating,  setRating]  = useState(null);
  const [score,   setScore]   = useState(0);
  const [comment, setComment] = useState('');
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [rateErr, setRateErr] = useState('');
  const [stats,   setStats]   = useState({ avg: 0, happy: 0, unhappy: 0, total: 0 });

  useEffect(() => {
    ratingsAPI.getMine()
      .then(r => {
        if (r.data.rating) {
          setRating(r.data.rating);
          setScore(r.data.rating.score);
          setComment(r.data.rating.comment || '');
        }
      })
      .catch(() => {});
    ratingsAPI.getPublic()
      .then(r => setStats(r.data.stats || {}))
      .catch(() => {});
  }, []);

  const submitRating = async e => {
    e.preventDefault();
    if (!score) return;
    setRateErr('');
    setSaving(true);
    try {
      const r = await ratingsAPI.submit({ score, comment });
      setRating(r.data.rating);
      setSaved(true);
      toast.success('Rating submitted successfully!');
    } catch (err) {
      const { msg } = getErrorMessage(err);
      setRateErr(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-content">
      <div className="dash-tabs">
        <button className={tab === 'messages' ? 'active' : ''} onClick={() => setTab('messages')}>
          <FaInbox /> Messages
        </button>
        <button className={tab === 'calendar' ? 'active' : ''} onClick={() => setTab('calendar')}>
          <FaCalendarAlt /> Book Meeting
        </button>
        <button className={tab === 'rate' ? 'active' : ''} onClick={() => setTab('rate')}>
          <FaStar /> Rate Me
        </button>
      </div>

      {tab === 'messages' && (
        <MessageThread partnerId="admin_resolve" partnerName="Rana Hamad Iftikhar" partnerAvatar="RH" />
      )}
      {tab === 'calendar' && <CalendarTab />}

      {tab === 'rate' && (
        <div className="rate-wrap">
          {/* Stats */}
          <div className="rate-stats">
            <div className="rate-stat">
              <FaSmile className="rs-happy" />
              <span className="rs-num">{stats.happy || 0}</span>
              <span className="rs-lbl">Happy Clients</span>
            </div>
            <div className="rate-stat">
              <FaMeh className="rs-neutral" />
              <span className="rs-num">{stats.total || 0}</span>
              <span className="rs-lbl">Total Reviews</span>
            </div>
            <div className="rate-stat">
              <FaFrown className="rs-unhappy" />
              <span className="rs-num">{stats.unhappy || 0}</span>
              <span className="rs-lbl">Unhappy</span>
            </div>
          </div>

          {/* Success state */}
          {(saved || rating) ? (
            <div className="rate-done">
              <FaCheckCircle className="rate-done-icon" />
              <h3>Thank you for your feedback!</h3>
              <Stars value={rating?.score || score} readonly />
              {(rating?.comment || comment) && (
                <p className="rate-comment">"{rating?.comment || comment}"</p>
              )}
              <button
                className="btn-outline"
                style={{ marginTop: '1rem' }}
                onClick={() => { setSaved(false); setRateErr(''); }}
              >
                Edit Rating
              </button>
            </div>
          ) : (
            <form className="rate-form" onSubmit={submitRating}>
              <h3>How was your experience?</h3>
              <p>Your honest feedback helps improve the service.</p>

              <Stars value={score} onChange={n => { setScore(n); setRateErr(''); }} />

              {score > 0 && (
                <div className={`rate-mood ${score >= 4 ? 'happy' : score === 3 ? 'neutral' : 'unhappy'}`}>
                  {score >= 4 ? <FaSmile /> : score === 3 ? <FaMeh /> : <FaFrown />}
                  {score >= 4 ? 'Great experience!' : score === 3 ? 'It was okay.' : 'Room for improvement.'}
                </div>
              )}

              <textarea
                className="form-textarea"
                style={{ minHeight: '80px' }}
                placeholder="Leave a comment (optional)..."
                value={comment}
                onChange={e => setComment(e.target.value)}
              />

              {/* Inline error banner */}
              <AnimatePresence>
                {rateErr && (
                  <ErrorBanner message={rateErr} type="server" onDismiss={() => setRateErr('')} />
                )}
              </AnimatePresence>

              <button
                type="submit"
                className="btn-green"
                disabled={!score || saving}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {saving ? <><FaSpinner className="spin-anim" /> Submitting...</> : 'Submit Rating'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   ADMIN DASHBOARD
───────────────────────────────────────────────────────── */
function AdminDashboard() {
  const [tab,          setTab]          = useState('inbox');
  const [convos,       setConvos]       = useState([]);
  const [activeClient, setActiveClient] = useState(null);
  const [ratings,      setRatings]      = useState([]);
  const [rStats,       setRStats]       = useState({});
  const [contacts,     setContacts]     = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loadingC,     setLoadingC]     = useState(true);
  const [loadErr,      setLoadErr]      = useState('');

  useEffect(() => {
    messagesAPI.getConvos()
      .then(r => setConvos(r.data.conversations || []))
      .catch(err => { const { msg } = getErrorMessage(err); setLoadErr(msg); })
      .finally(() => setLoadingC(false));
  }, []);

  useEffect(() => {
    if (tab === 'ratings') {
      ratingsAPI.getAdmin()
        .then(r => { setRatings(r.data.ratings || []); setRStats(r.data.stats || {}); })
        .catch(err => { const { msg } = getErrorMessage(err); toast.error(msg); });
    }
    if (tab === 'contacts') {
      contactAPI.getAll()
        .then(r => setContacts(r.data.submissions || []))
        .catch(err => { const { msg } = getErrorMessage(err); toast.error(msg); });
    }
    if (tab === 'testimonials') {
      testimonialsAPI.getAll()
        .then(r => setTestimonials(r.data.testimonials || []))
        .catch(err => { const { msg } = getErrorMessage(err); toast.error(msg); });
    }
  }, [tab]);

  const totalUnread = convos.reduce((s, c) => s + (c.unread || 0), 0);

  const updateContact = async (id, status) => {
    try {
      await contactAPI.updateStatus(id, { status });
      setContacts(p => p.map(c => c._id === id ? { ...c, status } : c));
      toast.success('Status updated');
    } catch (err) {
      const { msg } = getErrorMessage(err);
      toast.error(msg);
    }
  };

  const approveT = async id => {
    try {
      await testimonialsAPI.approve(id);
      setTestimonials(p => p.map(t => t._id === id ? { ...t, status: 'approved' } : t));
      toast.success('Testimonial approved');
    } catch (err) {
      const { msg } = getErrorMessage(err);
      toast.error(msg);
    }
  };

  const deleteT = async id => {
    try {
      await testimonialsAPI.remove(id);
      setTestimonials(p => p.filter(t => t._id !== id));
      toast.success('Testimonial deleted');
    } catch (err) {
      const { msg } = getErrorMessage(err);
      toast.error(msg);
    }
  };

  return (
    <div className="dash-content">
      <div className="dash-tabs">
        <button className={tab === 'inbox' ? 'active' : ''} onClick={() => setTab('inbox')}>
          <FaInbox /> Inbox {totalUnread > 0 && <span className="tab-badge">{totalUnread}</span>}
        </button>
        <button className={tab === 'contacts' ? 'active' : ''} onClick={() => setTab('contacts')}>
          <FaEnvelope /> Forms
        </button>
        <button className={tab === 'ratings' ? 'active' : ''} onClick={() => setTab('ratings')}>
          <FaChartBar /> Ratings
        </button>
        <button className={tab === 'testimonials' ? 'active' : ''} onClick={() => setTab('testimonials')}>
          <FaComments /> Testimonials
        </button>
        <button className={tab === 'calendar' ? 'active' : ''} onClick={() => setTab('calendar')}>
          <FaCalendarAlt /> Calendar
        </button>
      </div>

      {/* ── INBOX ── */}
      {tab === 'inbox' && (
        <div className="admin-inbox">
          <div className="inbox-sidebar">
            {loadingC && (
              <div className="dash-loader"><FaSpinner className="spin-anim" /><span>Loading...</span></div>
            )}
            <AnimatePresence>
              {loadErr && (
                <ErrorBanner message={loadErr} type="server" onDismiss={() => setLoadErr('')} />
              )}
            </AnimatePresence>
            {!loadingC && !loadErr && convos.length === 0 && (
              <div className="dash-empty"><FaInbox /><p>No conversations yet</p></div>
            )}
            {convos.map(({ user, lastMsg, unread }) => user && (
              <button
                key={user._id}
                className={`inbox-item${activeClient?._id === user._id ? ' active' : ''}`}
                onClick={() => setActiveClient(user)}
              >
                <div className="inbox-av">{user.avatar || user.name?.[0]}</div>
                <div className="inbox-meta">
                  <div className="inbox-name">{user.name}</div>
                  <div className="inbox-preview">{lastMsg?.text?.slice(0, 38) || 'No messages'}...</div>
                </div>
                {unread > 0 && <span className="inbox-unread">{unread}</span>}
              </button>
            ))}
          </div>
          <div className="inbox-thread">
            {activeClient
              ? <MessageThread
                  partnerId={activeClient._id}
                  partnerName={activeClient.name}
                  partnerAvatar={activeClient.avatar || activeClient.name?.[0]}
                />
              : (
                <div className="dash-empty" style={{ marginTop: '4rem' }}>
                  <FaComments />
                  <p>Select a conversation to start messaging</p>
                </div>
              )
            }
          </div>
        </div>
      )}

      {/* ── CONTACTS ── */}
      {tab === 'contacts' && (
        <div className="admin-contacts">
          {contacts.length === 0 && (
            <div className="dash-empty"><FaEnvelope /><p>No contact submissions yet</p></div>
          )}
          {contacts.map(c => (
            <div key={c._id} className="contact-row">
              <div className="contact-row-top">
                <div className="inbox-av">{c.firstName?.[0]}</div>
                <div className="cr-info">
                  <strong>{c.firstName} {c.lastName}</strong>
                  <a href={`mailto:${c.email}`} className="cr-email">{c.email}</a>
                  {c.phone && <span className="cr-phone">{c.phone}</span>}
                </div>
                <div className="cr-right">
                  <span className={`status-badge status-${c.status}`}>{c.status}</span>
                  <span className="cr-date">{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              {c.subject && <div className="cr-subject">{c.subject}</div>}
              <p className="cr-msg">{c.message}</p>
              <div className="cr-actions">
                <a
                  href={`mailto:${c.email}?subject=Re: ${c.subject || 'Your message'}`}
                  className="btn-green"
                  style={{ fontSize: '.78rem', padding: '.38rem .9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <FaReply /> Reply
                </a>
                <select className="status-select" value={c.status} onChange={e => updateContact(c._id, e.target.value)}>
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── RATINGS ── */}
      {tab === 'ratings' && (
        <div className="admin-ratings">
          <div className="rating-summary">
            {[
              { num: parseFloat(rStats.avg || 0).toFixed(1), label: 'Avg Rating', extra: <Stars value={Math.round(rStats.avg || 0)} readonly /> },
              { num: rStats.happy   || 0, label: 'Happy',   icon: <FaSmile className="rs-happy" />   },
              { num: rStats.unhappy || 0, label: 'Unhappy', icon: <FaFrown className="rs-unhappy" /> },
              { num: rStats.total   || 0, label: 'Total' },
            ].map((s, i) => (
              <div key={i} className="rs-card">
                {s.icon && s.icon}
                <span className="rs-num">{s.num}</span>
                <span className="rs-label">{s.label}</span>
                {s.extra && s.extra}
              </div>
            ))}
          </div>
          <div className="rating-list">
            {ratings.length === 0 && <div className="dash-empty"><FaStar /><p>No ratings yet</p></div>}
            {ratings.map(r => (
              <div key={r._id} className="rating-row">
                <div className="rating-row-user">
                  <div className="inbox-av">{r.user?.avatar || r.user?.name?.[0] || '?'}</div>
                  <div>
                    <strong>{r.user?.name || 'Unknown'}</strong>
                    <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <Stars value={r.score} readonly />
                {r.comment && <p className="rate-comment">"{r.comment}"</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TESTIMONIALS ── */}
      {tab === 'testimonials' && (
        <div className="admin-testimonials">
          {testimonials.length === 0 && (
            <div className="dash-empty"><FaComments /><p>No testimonials yet</p></div>
          )}
          {testimonials.map(t => (
            <div key={t._id} className="testimonial-row">
              <div className="t-row-header">
                <div className="inbox-av">{t.clientName?.[0] || '?'}</div>
                <div className="t-meta">
                  <strong>{t.clientName}</strong>
                  <span>{t.clientTitle}{t.clientCompany && ` at ${t.clientCompany}`}</span>
                </div>
                <span className={`status-badge status-${t.status}`}>{t.status}</span>
              </div>
              <p className="t-content">"{t.content}"</p>
              <div className="t-actions">
                {t.status !== 'approved' && (
                  <button className="btn-green t-btn" onClick={() => approveT(t._id)}>
                    <FaCheck /> Approve
                  </button>
                )}
                <button className="btn-outline t-btn" onClick={() => deleteT(t._id)}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'calendar' && <CalendarTab />}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN DASHBOARD WRAPPER
───────────────────────────────────────────────────────── */
export default function Dashboard({ onClose }) {
  const { currentUser } = useAuth();
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div
        className="modal-box dashboard-box"
        initial={{ opacity: 0, scale: .95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: .95, y: 20 }}
        transition={{ duration: .25 }}
      >
        <div className="dash-header">
          <div className="dash-title">
            {currentUser.role === 'admin' ? <FaTachometerAlt /> : <FaUsers />}
            <span>
              {currentUser.role === 'admin' ? 'Admin Dashboard' : `Hi, ${currentUser.name.split(' ')[0]}`}
            </span>
            <span className={`dash-role ${currentUser.role}`}>{currentUser.role}</span>
          </div>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>
        {currentUser.role === 'admin' ? <AdminDashboard /> : <ClientDashboard />}
      </motion.div>
    </div>
  );
}
