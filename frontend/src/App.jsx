import { useState, Suspense, lazy } from 'react';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TechStrip from './components/TechStrip';
import Services from './components/Services';
import Projects from './components/Projects';
import Skills from './components/Skills';
import About from './components/About';
import Experience from './components/Experience';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';

const Dashboard = lazy(() => import('./components/Dashboard'));

function DevFolioApp() {
  const [dashOpen, setDashOpen] = useState(false);
  const { currentUser, logout, unreadCount } = useAuth();

  return (
    <>
      <Toaster position="bottom-right" toastOptions={{
        style: { background: 'var(--bg3)', color: 'var(--white)', border: '1px solid var(--border)', fontFamily: 'var(--font-body)', fontSize: '.875rem', borderRadius: '10px' },
        success: { iconTheme: { primary: '#b5f23d', secondary: '#000' } },
        error: { iconTheme: { primary: '#ff4d4d', secondary: '#fff' } },
      }} />
      <Navbar onOpenDashboard={() => setDashOpen(true)} currentUser={currentUser} logout={logout} unreadCount={unreadCount} />
      <main>
        <Hero />
        <TechStrip />
        <Services />
        <Projects />
        <Skills />
        <About />
        <Experience />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <AnimatePresence>
        {dashOpen && (
          <Suspense fallback={null}>
            <Dashboard onClose={() => setDashOpen(false)} />
          </Suspense>
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DevFolioApp />
    </AuthProvider>
  );
}
