import { useState, useEffect } from 'react';
import { Link } from 'react-scroll';
import { FaBars, FaTimes, FaBell, FaTachometerAlt, FaSignOutAlt, FaComments } from 'react-icons/fa';
import AuthModal from './AuthModal';
import './Navbar.css';

const NAV_LINKS = ['Home','Services','Projects','Skills','About','Experience','Testimonials','Contact'];

export default function Navbar({ onOpenDashboard, currentUser, logout, unreadCount }) {
  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);
  const [authOpen,  setAuthOpen]  = useState(false);
  const [dropOpen,  setDropOpen]  = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="nav-inner">
          <a className="nav-logo" href="#home">
            Dev<span className="accent">Folio</span><span className="nav-logo-dot">.</span>
          </a>

          <ul className="nav-links">
            {NAV_LINKS.map(name => (
              <li key={name}>
                <Link to={name.toLowerCase()} smooth duration={700} offset={-70} spy activeClass="active">
                  {name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="nav-right">
            {currentUser ? (
              <div className="nav-user-area">
                <button className="nav-bell" onClick={onOpenDashboard} aria-label="Messages">
                  <FaBell />
                  {unreadCount > 0 && <span className="nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </button>
                <div className="nav-avatar-wrap">
                  <button className="nav-avatar" onClick={() => setDropOpen(v => !v)}>
                    {currentUser.avatar || currentUser.name?.[0]}
                  </button>
                  {dropOpen && (
                    <div className="nav-drop" onClick={() => setDropOpen(false)}>
                      <div className="nav-drop-info">
                        <strong>{currentUser.name}</strong>
                        <span>{currentUser.email}</span>
                        <span className={`drop-role ${currentUser.role}`}>{currentUser.role}</span>
                      </div>
                      <button onClick={onOpenDashboard}>
                        {currentUser.role === 'admin' ? <><FaTachometerAlt /> Dashboard</> : <><FaComments /> Messages</>}
                      </button>
                      <button className="drop-logout" onClick={logout}><FaSignOutAlt /> Sign Out</button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <button className="btn-outline nav-btn-sm" onClick={() => setAuthOpen(true)}>Sign In</button>
                <button className="btn-green nav-btn-sm" onClick={() => setAuthOpen(true)}>Hire Me</button>
              </>
            )}
            <button className="nav-burger" onClick={() => setMenuOpen(v => !v)} aria-label="Menu">
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="nav-drawer">
            {NAV_LINKS.map(name => (
              <Link key={name} to={name.toLowerCase()} smooth duration={700} offset={-70}
                className="drawer-link" onClick={() => setMenuOpen(false)}>{name}</Link>
            ))}
            <div className="drawer-footer">
              {currentUser
                ? <button className="btn-outline" style={{width:'100%',justifyContent:'center'}} onClick={() => {onOpenDashboard();setMenuOpen(false);}}>Dashboard</button>
                : <button className="btn-green" style={{width:'100%',justifyContent:'center'}} onClick={() => {setAuthOpen(true);setMenuOpen(false);}}>Sign In / Hire Me</button>
              }
            </div>
          </div>
        )}
      </nav>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
